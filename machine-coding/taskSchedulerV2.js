class TaskScheduler{
  constructor(concurrency){
    this.concurrency = concurrency;
    this.runningTasks = 0;
    this.queue = []
  }
  
  getNextTask(){
    if(this.runningTasks < this.concurrency && this.queue.length > 0) {
      const nextTask = this.queue.shift()
      nextTask()
    }
  }

  add(task){
    return new Promise((resolve, reject) => {
      async function __taskRunner(){
        this.runningTasks += 1
        try {
          const result = await task()
          console.log("taskRunner try resolve results",result)
          resolve(result)
        }catch(err){
          console.log("taskRunner catch reject error",err)
          reject(err)
        } finally{
          this.runningTasks -= 1
          this.getNextTask()
        }
      }

      if(this.runningTasks < this.concurrency) {
        __taskRunner.call(this) 
      } else {
        this.queue.push(__taskRunner.bind(this))
      }
    })
  }
}

const scheduler = new TaskScheduler(1)

scheduler.add(() => new Promise(res => setTimeout(() => res("Task 1"), 10000)))
scheduler.add(() => new Promise(res => setTimeout(() => res("Task 2"), 2000)))
scheduler.add(() => new Promise(res => setTimeout(() => res("Task 3"), 200)))
scheduler.add(() => new Promise(res => setTimeout(() => res("Task 4"), 200)))