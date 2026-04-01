function DeepClone(obj, map = new WeekMap()) {
  if (obj === null || typeof obj !== "object") return obj;
  if (obj instanceof Date) return new Date(obj);
  if (obj instanceof RegExp) return new RegExp(obj);

  if (map.has(obj)) return map.get(obj);

  const cloneItem = Array.isArray(obj)?[]:{};
    map.set(obj, cloneItem)
    for(let key in obj){
        if(obj.hasOwnProperty(key)){
            cloneItem[key] = DeepClone(obj[key], map)
        }
    }
    return cloneItem;
    // structuredClone
}
