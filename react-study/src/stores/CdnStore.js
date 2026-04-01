import { flow, makeAutoObservable } from "mobx";

class CdnStore {
  content = null;
  loading = false;
  error = null;
  activeFlow = null; // 存储当前活动的flow
  
  constructor() {
    makeAutoObservable(this, {
      loadWithFlow: flow,
      loadWithCancelableFlow: flow
    });
  }
  
  /**
   * 方案1：基础flow版本 - 利用flow的cancel方法
   */
  *loadWithFlow(resourceId) {
    // 如果有正在进行的flow，取消它
    if (this.activeFlow) {
      console.log('取消上一个flow');
      this.activeFlow.cancel();
    }
    
    this.loading = true;
    this.content = null;
    this.error = null;
    
    try {
      // 分步执行，每个yield点都可以被取消
      console.log('步骤1: 验证资源ID');
      yield this.validateResource(resourceId);
      
      console.log('步骤2: 从主CDN加载');
      const primaryData = yield this.loadFromPrimary(resourceId);
      
      // 如果主CDN数据需要额外处理
      console.log('步骤3: 处理数据');
      const processedData = yield this.processData(primaryData);
      
      // 如果主CDN数据不完整，从备份加载
      if (!processedData.complete) {
        console.log('步骤4: 从备份CDN补充数据');
        const backupData = yield this.loadFromBackup(resourceId);
        Object.assign(processedData, backupData);
      }
      
      this.content = processedData;
      
    } catch (error) {
      // 如果是取消导致的错误，不更新error状态
      if (error?.message !== 'FLOW_CANCELLED') {
        this.error = error.message;
      }
    } finally {
      this.loading = false;
      this.activeFlow = null;
    }
  }
  
  /**
   * 方案2：高级flow版本 - 支持多阶段取消
   */
  *loadWithCancelableFlow(resourceId) {
    const flowId = Date.now();
    console.log(`Flow ${flowId} 启动`);
    
    this.loading = true;
    this.content = null;
    this.error = null;
    
    // 创建多个CDN请求，但按策略执行
    const cdns = [
      { name: 'CDN-香港', priority: 1, delay: 3000 },
      { name: 'CDN-新加坡', priority: 2, delay: 1000 },
      { name: 'CDN-东京', priority: 3, delay: 2000 }
    ].sort((a, b) => a.priority - b.priority);
    
    let result = null;
    let attempts = 0;
    
    for (const cdn of cdns) {
      attempts++;
      console.log(`[Flow ${flowId}] 尝试从 ${cdn.name} 加载 (尝试 ${attempts}/${cdns.length})`);
      
      try {
        // ★ 关键：每个yield点都可以被取消
        result = yield this.loadFromCdnWithTimeout(cdn, resourceId, 2000);
        
        // 如果成功，不再尝试其他CDN
        console.log(`[Flow ${flowId}] ${cdn.name} 加载成功，停止后续尝试`);
        break;
        
      } catch (error) {
        // 如果是取消错误，终止整个flow
        if (error?.message === 'FLOW_CANCELLED') {
          console.log(`[Flow ${flowId}] 被外部取消`);
          throw error;
        }
        
        // 其他错误，继续尝试下一个CDN
        console.log(`[Flow ${flowId}] ${cdn.name} 失败:`, error.message);
        
        // 如果这是最后一个CDN，抛出错误
        if (attempts === cdns.length) {
          throw new Error('所有CDN都加载失败');
        }
      }
    }
    
    // 后处理步骤 - 也可能被取消
    console.log(`[Flow ${flowId}] 数据处理中...`);
    this.content = yield this.enhanceResult(result);
    console.log(`[Flow ${flowId}] 完成`);
  }
  
  /**
   * 带超时的CDN加载
   */
  loadFromCdnWithTimeout(cdn, resourceId, timeout) {
    return new Promise((resolve, reject) => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => {
        controller.abort();
        reject(new Error(`${cdn.name} 超时`));
      }, timeout);
      
      fetch(`https://${cdn.name}.example.com/resource/${resourceId}`, {
        signal: controller.signal
      })
        .then(r => r.json())
        .then(data => {
          clearTimeout(timeoutId);
          resolve(data);
        })
        .catch(err => {
          clearTimeout(timeoutId);
          if (err.name === 'AbortError') {
            reject(new Error(`${cdn.name} 被取消`));
          } else {
            reject(err);
          }
        });
    });
  }
  
  // 模拟异步验证
  validateResource(id) {
    return new Promise(resolve => {
      setTimeout(() => {
        if (id) resolve(id);
        else throw new Error('无效ID');
      }, 500);
    });
  }
  
  // 模拟主CDN加载
  loadFromPrimary(id) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ source: 'primary', id, data: '部分数据', complete: false });
      }, 1000);
    });
  }
  
  // 模拟备份CDN加载
  loadFromBackup(id) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ source: 'backup', extra: '补充数据' });
      }, 800);
    });
  }
  
  // 模拟数据处理
  processData(data) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ ...data, processed: true });
      }, 600);
    });
  }
  
  // 模拟结果增强
  enhanceResult(result) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve({ ...result, enhanced: true, timestamp: Date.now() });
      }, 400);
    });
  }
  
  /**
   * 启动可取消的flow
   */
  startCancelableFlow(resourceId) {
    // 存储flow promise
    this.activeFlow = this.loadWithCancelableFlow(resourceId);
    
    // 返回带有额外方法的promise
    const flowPromise = this.activeFlow;
    flowPromise.cancel = () => {
      if (this.activeFlow) {
        console.log('手动取消flow');
        this.activeFlow.cancel();
        this.activeFlow = null;
      }
    };
    
    return flowPromise;
  }
}
export  default CdnStore;