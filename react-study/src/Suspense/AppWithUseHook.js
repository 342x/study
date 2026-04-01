// AppWithUseHook.js (React 18+ 版本)
import React, { Suspense, use } from 'react';

// 模拟数据获取
const fetchUserData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        name: '张三',
        email: 'zhangsan@example.com',
        avatar: 'https://i.pravatar.cc/150?u=1'
      });
    }, 2000);
  });
};

const fetchPostsData = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 1, title: '文章1', content: '内容1' },
        { id: 2, title: '文章2', content: '内容2' }
      ]);
    }, 3000);
  });
};

// 创建数据 promise
const userPromise = fetchUserData();
const postsPromise = fetchPostsData();

// 用户信息组件
const UserInfo = () => {
  const user = use(userPromise);
  
  return (
    <div style={styles.userInfo}>
      <img src={user.avatar} alt={user.name} style={styles.avatar} />
      <h2>{user.name}</h2>
      <p>{user.email}</p>
    </div>
  );
};

// 文章列表组件
const PostList = () => {
  const posts = use(postsPromise);
  
  return (
    <div style={styles.posts}>
      <h3>文章列表</h3>
      {posts.map(post => (
        <div key={post.id} style={styles.post}>
          <h4>{post.title}</h4>
          <p>{post.content}</p>
        </div>
      ))}
    </div>
  );
};

// 主应用
const AppWithUseHook = () => {
  return (
    <div style={styles.app}>
      <h1>React Suspense + use Hook 示例</h1>
      
      <Suspense fallback={<div>加载用户信息中...</div>}>
        <UserInfo />
      </Suspense>
      
      <Suspense fallback={<div>加载文章中...</div>}>
        <PostList />
      </Suspense>
    </div>
  );
};

const styles = {
  app: {
    maxWidth: '600px',
    margin: '0 auto',
    padding: '20px'
  },
  userInfo: {
    padding: '20px',
    backgroundColor: '#f0f0f0',
    borderRadius: '8px',
    marginBottom: '20px'
  },
  avatar: {
    width: '100px',
    height: '100px',
    borderRadius: '50%'
  },
  posts: {
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px'
  },
  post: {
    padding: '10px',
    borderBottom: '1px solid #ddd'
  }
};

export default AppWithUseHook;