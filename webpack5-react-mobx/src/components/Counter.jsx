import React from 'react';
import { observer } from 'mobx-react-lite';
import counterStore from '../stores/countStore';
import styles from './Counter.module.less';

const Counter = observer(() => {
  const { count, loading, doubleCount, increment, decrement, incrementAsync } = counterStore;

  return (
    <div className={styles.counter}>
      <h2>计数器示例</h2>
      <div className={styles.display}>
        <span>当前计数: {count}</span>
        <span>双倍计数: {doubleCount}</span>
      </div>
      <div className={styles.buttons}>
        <button onClick={decrement} className={styles.btn}>
          -1
        </button>
        <button onClick={increment} className={styles.btn}>
          +1
        </button>
        <button onClick={incrementAsync} className={styles.btn} disabled={loading}>
          {loading ? '加载中...' : '+1 (异步)'}
        </button>
      </div>
    </div>
  );
});

export default Counter;
