import { createAtom, autorun } from "mobx";

class ClockDemo {
    atom;
    intervalHandler = null;
    currentDateTime;

    constructor() {
        // 创建atom，传入三个参数：
        this.atom = createAtom(
            "Clock", // 1. 名称（用于调试）
            // 2. 从未被观察 → 被观察时调用（onBecomeObserved）
            () => this.startTicking(),
            // 3. 从被观察 → 未被观察时调用（onBecomeUnobserved）
            () => this.stopTicking()
        );
    }

    getTime() {
        // ★ 关键：通知MobX这个数据源正在被读取
        // 如果当前有reaction在运行，reportObserved返回true，并触发startTicking
        if (this.atom.reportObserved()) {
            return this.currentDateTime;
        } else {
            // 没有reaction在运行，返回默认值
            return new Date();
        }
    }

    tick() {
        this.currentDateTime = new Date();
        // ★ 关键：通知MobX数据已变化
        this.atom.reportChanged();
    }

    startTicking() {
        console.log('Clock started (有人开始观察我了)');
        this.tick(); // 立即执行一次
        this.intervalHandler = setInterval(() => this.tick(), 1000);
    }

    stopTicking() {
        console.log('Clock stopped (没人观察我了，节省资源)');
        clearInterval(this.intervalHandler);
        this.intervalHandler = null;
    }
}

// 使用示例
const clock = new ClockDemo();

// autorun会读取clock.getTime()，触发reportObserved，启动定时器
const disposer = autorun(() => {
    console.log('当前时间:', clock.getTime());
});

// 3秒后停止观察，定时器自动清除，节约资源
setTimeout(() => {
    disposer();
}, 3000);
export {ClockDemo}