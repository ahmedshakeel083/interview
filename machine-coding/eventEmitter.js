class MyEventEmitter{
  constructor(){
    this.eventListeners = {};
  }

  on(event, listener){
    if(!this.eventListeners[event]) this.eventListeners[event] = []
    this.eventListeners[event].push(listener)
    return true
  }

  emit(event, ...args){
    if(!this.eventListeners[event]) return false;
    const listeners = this.eventListeners[event]
    listeners.forEach(listener => listener(...args) );
  }

  off(event, listener){
    if(!this.eventListeners[event]) return false
    const index = this.eventListeners[event].indexOf(listener)
    if(index < 0) return false
    this.eventListeners[event].splice(index, 1)
    return true
  }

  once(event, listener){
    const wrapperFn = (...args) => {
      listener(...args)
      this.off(event, wrapperFn)
    }
    this.on(event, wrapperFn)
    return true;
  }
}

const greet = (username) => console.log(`User Registered with ${username}`)
const sendEmail = (username) => console.log(`Sending email to ${username}`)
const sendWhatsapp = (username) => console.log(`Whatsapp greeting to ${username}`)
const userLogout = (username) => console.log(`Logged out ${username}`)
const checkLastLogin = (username) => console.log(`Last login by ${username} was ${Date.now()}`) 

const e = new MyEventEmitter()

e.on("user:signup", greet)
e.on("user:signup", sendEmail)
e.once("user:signup", sendWhatsapp)
e.on("user:logout", userLogout)

e.emit("user:signup", "Shakeel")
e.emit("user:logout", "Shakeel")
e.off("user:signup", sendEmail)
e.emit("user:signup", "Ahmed")
e.emit("user:logout", "Ahmed")
