class TaskScheduler {
  constructor(concurrency){
    this.concurrency = Number(concurrency);
    this.running = 0;
    this.queue = []
  }

  add(task){
    return new Promise((resolve, reject) => {
      this.queue.push({ task, resolve, reject })
      this._next()
    })
  }

  _next(){
    while(this.running < this.concurrency && this.queue.length > 0) {
      const { task, resolve, reject } = this.queue.shift()
      this.running++

      Promise.resolve()
      .then(task)
      .then(
        (val) => {console.log(val);resolve(val)},
        (err) => {console.log(err);reject(err)})
      .finally(() => {
        this.running--
        this._next()
      })
    }
  }
}

const scheduler = new TaskScheduler(2)

scheduler.add(() => new Promise(res => setTimeout(() => res("Task 1"), 1000)))
scheduler.add(() => new Promise(res => setTimeout(() => res("Task 2"), 1000)))
scheduler.add(() => new Promise(res => setTimeout(() => res("Task 3"), 1000)))
scheduler.add(() => new Promise(res => setTimeout(() => res("Task 4"), 1000)))