class LruCache{
  constructor(capacity = 5){
    this.capacity = capacity;
    this.cache = new Map() // Map preserve insertion order
  }

  get(key) {
    if(!this.cache.has(key)) return -1

    const value = this.cache.get(key)  // find the value with help of key
    this.cache.delete(key)     // delete that entry
    this.cache.set(key, value) // Insert it again so it become the latest one
    return value            // In map the latest entry is the last one and oldest is first one
  }

  set(key, value){
    if(this.cache.has(key)) { // Find the existing entry than delete
      this.cache.delete(key) 
    } else if(this.cache.size >= this.capacity) { // find the current size of cache if equals
      const lruKey = this.cache.keys().next().value // the capacity than delete the first entry
      this.cache.delete(lruKey) 
    }
    this.cache.set(key, value) // insert the latest entry at the last
  }
}

// Sample
const lru = new LruCache(3)
lru.set("name", { name: "Shakeel Ahmed"})
lru.set("age", { age: "30"})
console.log(lru.get("age"))
lru.set("contact", { contact: "9999999"})
lru.set("profession", { profession: "engineer"})
console.log(lru);
