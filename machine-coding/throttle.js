function throttle(fn, duration){
  let lastCall = 0;

  return function(...args){
    if(Date.now() - lastCall < duration) return
    lastCall = Date.now()
    return fn(...args)
  }
}

const throttledMessages = throttle(sendChatMessage, 11)

function sendChatMessage(message){
  console.log(`Message sent: ${message}`)
}

throttledMessages("Hi ")
throttledMessages("How are u")
throttledMessages("How do u explain with such clarity")
throttledMessages("How do u explain with such clarity is ")
throttledMessages("How do u explain with such clarity is there")
throttledMessages("How do u explain with such clarity is there in the ")
throttledMessages("How do u explain with such clarity is there in the everything")
throttledMessages("How do u explain with such clarity is there in the everything of ")
throttledMessages("How do u explain with such clarity is there in the everything of shakeel")