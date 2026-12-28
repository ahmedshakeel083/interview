function debounce(fn, delay){
  let timer;
  return function(...args){
    clearTimeout(timer)
    timer = setTimeout(() => {
      fn(...args)
    }, delay)
  }
}

const debouncedSearch = debounce(search, 1000)

function search(query){
  console.log(`Searched: ${query}`)
}

debouncedSearch("javascript hard interview")
debouncedSearch("javascript hard interview q")
debouncedSearch("javascript hard interview que")
debouncedSearch("javascript hard interview questi")
debouncedSearch("javascript hard interview questions")