// UserProfile.js
import React from 'react';

// 模拟数据获取函数
const fetchUserData = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        id,
        name: `用户 ${id}`,
        email: `user${id}@example.com`,
        avatar: `https://i.pravatar.cc/150?u=${id}`,
        bio: '这是一个使用 Suspense 进行数据获取的示例。',
        posts: [
          { id: 1, title: '第一篇文章', date: '2024-01-01' },
          { id: 2, title: '第二篇文章', date: '2024-01-02' },
          { id: 3, title: '第三篇文章', date: '2024-01-03' }
        ]
      });
    }, 2000); // 模拟2秒网络延迟
  });
};

// 创建资源包装器
const createResource = (promise) => {
  let status = 'pending';
  let result;
  let suspender = promise.then(
    (data) => {
      status = 'success';
      result = data;
    },
    (error) => {
      status = 'error';
      result = error;
    }
  );

  return {
    read() {
      if (status === 'pending') {
        throw suspender;
      } else if (status === 'error') {
        throw result;
      }
      return result;
    }
  };
};

// 用户资料组件
const UserProfile = ({ userId }) => {
  // 注意：在实际项目中，你应该使用专门的库如 SWR 或 React Query
  // 这里为了演示 Suspense，手动创建了一个简单的资源
  const resource = React.useMemo(
    () => createResource(fetchUserData(userId)),
    [userId]
  );

  const user = resource.read();

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <img 
          src={user.avatar} 
          alt={user.name}
          style={styles.avatar}
        />
        <div>
          <h2>{user.name}</h2>
          <p style={styles.email}>{user.email}</p>
        </div>
      </div>
      
      <div style={styles.bio}>
        <h3>个人简介</h3>
        <p>{user.bio}</p>
      </div>

      <div style={styles.posts}>
        <h3>最新文章</h3>
        {user.posts.map(post => (
          <div key={post.id} style={styles.post}>
            <h4>{post.title}</h4>
            <small>{post.date}</small>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: {
    padding: '20px',
    backgroundColor: '#f8f9fa',
    borderRadius: '8px',
    marginTop: '20px'
  },
  header: {
    display: 'flex',
    gap: '20px',
    alignItems: 'center',
    marginBottom: '20px'
  },
  avatar: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    border: '3px solid #007bff'
  },
  email: {
    color: '#666',
    fontSize: '14px'
  },
  bio: {
    marginBottom: '20px',
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '4px'
  },
  posts: {
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '4px'
  },
  post: {
    padding: '10px',
    borderBottom: '1px solid #eee'
  }
};

export default UserProfile;