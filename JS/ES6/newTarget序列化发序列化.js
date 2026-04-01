// ============ 1. 基础类定义（带序列化支持）============

class Serializable {
    constructor(data = {}) {
        // 关键：new.target 指向实际 new 的那个类，不是 Serializable
        const ActualClass = new.target;
        
        if (!ActualClass) {
            throw new TypeError("必须使用 new 调用");
        }

        // 恢复数据
        Object.assign(this, data);
        
        // 保存类名到实例（用于序列化时识别）
        this.__class = ActualClass.name;
    }

    // 序列化：实例 → JSON
    serialize() {
        return JSON.stringify({
            __class: this.__class,
            data: this.toJSON()
        });
    }

    // 提取纯数据（子类可覆盖）
    toJSON() {
        const obj = { ...this };
        delete obj.__class; // 内部字段不导出
        return obj;
    }

    // ============ 关键：反序列化工厂方法 ============
    
    static deserialize(json) {
        const parsed = typeof json === 'string' ? JSON.parse(json) : json;
        const { __class, data } = parsed;

        // 在全局作用域或注册表中找到对应的类
        const ClassConstructor = this.getClassByName(__class);
        
        if (!ClassConstructor) {
            throw new Error(`未知类: ${__class}`);
        }

        // 关键：用找到的类 new，new.target 会指向它
        return new ClassConstructor(data);
    }

    // 类注册表（简单实现）
    static registry = new Map();

    static register(ClassConstructor) {
        this.registry.set(ClassConstructor.name, ClassConstructor);
        return ClassConstructor;
    }

    static getClassByName(name) {
        return this.registry.get(name);
    }
}


// ============ 2. 定义具体类（自动注册）============

class User extends Serializable {
    constructor(data = {}) {
        super(data); // new.target 会是 User
        this.role = 'user';
    }
}
Serializable.register(User);

class Admin extends Serializable {
    constructor(data = {}) {
        super(data); // new.target 会是 Admin
        this.role = 'admin';
        this.permissions = [];
    }
}
Serializable.register(Admin);

class Guest extends Serializable {
    constructor(data = {}) {
        super(data);
        this.expiresAt = Date.now() + 86400000;
    }
}
Serializable.register(Guest);


// ============ 3. 测试序列化/反序列化 ============

console.log("=== 创建实例 ===");
const admin = new Admin({ 
    id: 1, 
    name: '张三', 
    permissions: ['read', 'write', 'delete'] 
});
console.log("原始实例:", admin);
// Admin { id: 1, name: '张三', role: 'admin', permissions: [...], __class: 'Admin' }

console.log("\n=== 序列化 ===");
const serialized = admin.serialize();
console.log("JSON:", serialized);
// {"__class":"Admin","data":{"id":1,"name":"张三","role":"admin","permissions":[...]}}

console.log("\n=== 反序列化（关键！）===");
const restored = Serializable.deserialize(serialized);
console.log("恢复后的类型:", restored.constructor.name); // Admin
console.log("恢复后的实例:", restored);
console.log("是 Admin 实例?", restored instanceof Admin); // true


// ============ 4. 更强大的版本：自动继承链恢复 ============

class AdvancedSerializable extends Serializable {
    constructor(data = {}) {
        super(data);
        
        // 利用 new.target 做更精细的控制
        const ActualClass = new.target;
        
        // 自动调用子类的初始化钩子
        if (ActualClass.init && !data._restored) {
            ActualClass.init.call(this, data);
        }
    }

    static deserialize(json) {
        const parsed = typeof json === 'string' ? JSON.parse(json) : json;
        const ClassConstructor = this.getClassByName(parsed.__class);
        
        // 标记为恢复模式，避免重复初始化
        parsed.data._restored = true;
        
        const instance = new ClassConstructor(parsed.data);
        delete instance._restored;
        
        return instance;
    }
}


// ============ 5. 实际应用场景：游戏存档系统 ============

class GameEntity extends AdvancedSerializable {
    constructor(data = {}) {
        super(data);
        this.createdAt = data.createdAt || Date.now();
    }
    
    static init(data) {
        // 首次创建时的初始化（反序列化时不执行）
        console.log(`创建新实体: ${this.name}`);
    }
}

class Player extends GameEntity {
    constructor(data = {}) {
        super(data);
        this.hp = data.hp ?? 100;
        this.inventory = data.inventory ?? [];
    }
    
    attack() { return '攻击!'; }
}
Serializable.register(Player);

class Monster extends GameEntity {
    constructor(data = {}) {
        super(data);
        this.hp = data.hp ?? 50;
        this.aiType = data.aiType || 'aggressive';
    }
    
    roar() { return '吼叫!'; }
}
Serializable.register(Monster);

// 模拟游戏场景
console.log("\n=== 游戏存档测试 ===");
const player = new Player({ name: '勇者', hp: 80, inventory: ['剑', '盾'] });
const monster = new Monster({ name: '史莱姆', aiType: 'passive' });

const saveData = [
    player.serialize(),
    monster.serialize()
];

console.log("存档数据:", saveData);

// 加载存档
console.log("\n=== 加载存档 ===");
const loadedEntities = saveData.map(data => Serializable.deserialize(data));

loadedEntities.forEach(entity => {
    console.log(`加载了 ${entity.constructor.name}: ${entity.name}`);
    console.log(`  方法可用? ${entity.attack ? '有attack' : '有roar'}`);
});