class taskScheduler {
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
      .then(() => task())
      .then(resolve, reject)
      .finally(() => {
        this.running--
        this._next()
      })
    }
  }
}