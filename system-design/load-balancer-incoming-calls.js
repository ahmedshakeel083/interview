// Create a load balancer instance
function createLoadBalancer(maxCapacities) {
    // Private variables (closure)
    const repCapacities = maxCapacities;
    const activeCalls = new Array(maxCapacities.length).fill(0);
    const availableReps = [];
    const waitQueue = [];
    
    // Initialize available reps (those with capacity > 0)
    for (let i = 0; i < maxCapacities.length; i++) {
        if (maxCapacities[i] > 0) {
            availableReps.push(i);
        }
    }
    
    // Private helper function
    function assign(repId, callId) {
        activeCalls[repId]++;
        console.log(`Call ${callId} → Rep ${repId}  (${activeCalls[repId]}/${repCapacities[repId]})`);
        
        // If rep still has capacity, add back to available queue
        if (activeCalls[repId] < repCapacities[repId]) {
            availableReps.push(repId);
        }
    }
    
    // Public methods (returned as object)
    function incomingCall(callId) {
        if (availableReps.length === 0) {
            waitQueue.push(callId);
            console.log(`Call ${callId} waiting (queue size: ${waitQueue.length})`);
            return;
        }
        
        const repId = availableReps.shift(); // FIFO among available reps
        assign(repId, callId);
    }
    
    function callEnds(repId) {
        if (activeCalls[repId] === 0) {
            console.log(`Error: Rep ${repId} has no active calls`);
            return;
        }
        
        activeCalls[repId]--;
        console.log(`Rep ${repId} ended call. Active: ${activeCalls[repId]}/${repCapacities[repId]}`);
        
        // Give next waiting call to this rep immediately
        if (waitQueue.length > 0) {
            const nextCall = waitQueue.shift();
            assign(repId, nextCall);
        } 
        // No waiting calls, add rep back to available pool if it has capacity
        else if (activeCalls[repId] < repCapacities[repId]) {
            availableReps.push(repId);
        }
    }
    
    function getState() {
        return {
            activeCalls: [...activeCalls],
            availableReps: [...availableReps],
            waitingCalls: [...waitQueue]
        };
    }
    
    // Return public API
    return {
        incomingCall,
        callEnds,
        getState
    };
}

// Alternative: Factory function that returns individual functions (more functional style)
function createFunctionalLoadBalancer(maxCapacities) {
    // Mutable state
    let repCapacities = maxCapacities;
    let activeCalls = new Array(maxCapacities.length).fill(0);
    let availableReps = [];
    let waitQueue = [];
    
    // Initialize
    for (let i = 0; i < maxCapacities.length; i++) {
        if (maxCapacities[i] > 0) {
            availableReps.push(i);
        }
    }
    
    // Return functions that close over the state
    return {
        incomingCall: function(callId) {
            if (availableReps.length === 0) {
                waitQueue.push(callId);
                console.log(`Call ${callId} waiting (queue size: ${waitQueue.length})`);
                return;
            }
            
            const repId = availableReps.shift();
            activeCalls[repId]++;
            console.log(`Call ${callId} → Rep ${repId}  (${activeCalls[repId]}/${repCapacities[repId]})`);
            
            if (activeCalls[repId] < repCapacities[repId]) {
                availableReps.push(repId);
            }
        },
        
        callEnds: function(repId) {
            if (activeCalls[repId] === 0) {
                console.log(`Error: Rep ${repId} has no active calls`);
                return;
            }
            
            activeCalls[repId]--;
            console.log(`Rep ${repId} ended call. Active: ${activeCalls[repId]}/${repCapacities[repId]}`);
            
            if (waitQueue.length > 0) {
                const nextCall = waitQueue.shift();
                activeCalls[repId]++;
                console.log(`Call ${nextCall} → Rep ${repId}  (${activeCalls[repId]}/${repCapacities[repId]})`);
                
                if (activeCalls[repId] < repCapacities[repId]) {
                    availableReps.push(repId);
                }
            } else if (activeCalls[repId] < repCapacities[repId]) {
                availableReps.push(repId);
            }
        },
        
        getState: function() {
            return {
                activeCalls: [...activeCalls],
                availableReps: [...availableReps],
                waitingCalls: [...waitQueue]
            };
        }
    };
}

// Even more functional: Pure functions with explicit state passing
// (State is passed as argument and returned as new state)
const LoadBalancerOps = {
    // Initialize state
    init: (maxCapacities) => ({
        repCapacities: maxCapacities,
        activeCalls: new Array(maxCapacities.length).fill(0),
        availableReps: maxCapacities.reduce((acc, cap, idx) => {
            if (cap > 0) acc.push(idx);
            return acc;
        }, []),
        waitQueue: []
    }),
    
    // Incoming call (returns new state)
    incomingCall: (state, callId) => {
        if (state.availableReps.length === 0) {
            console.log(`Call ${callId} waiting (queue size: ${state.waitQueue.length + 1})`);
            return {
                ...state,
                waitQueue: [...state.waitQueue, callId]
            };
        }
        
        const repId = state.availableReps[0];
        const newAvailableReps = state.availableReps.slice(1);
        const newActiveCalls = [...state.activeCalls];
        newActiveCalls[repId]++;
        
        console.log(`Call ${callId} → Rep ${repId}  (${newActiveCalls[repId]}/${state.repCapacities[repId]})`);
        
        // If rep still has capacity, add back to available queue
        const finalAvailableReps = newActiveCalls[repId] < state.repCapacities[repId]
            ? [...newAvailableReps, repId]
            : newAvailableReps;
        
        return {
            ...state,
            activeCalls: newActiveCalls,
            availableReps: finalAvailableReps
        };
    },
    
    // Call ends (returns new state)
    callEnds: (state, repId) => {
        if (state.activeCalls[repId] === 0) {
            console.log(`Error: Rep ${repId} has no active calls`);
            return state;
        }
        
        const newActiveCalls = [...state.activeCalls];
        newActiveCalls[repId]--;
        
        console.log(`Rep ${repId} ended call. Active: ${newActiveCalls[repId]}/${state.repCapacities[repId]}`);
        
        // Give next waiting call to this rep immediately
        if (state.waitQueue.length > 0) {
            const nextCall = state.waitQueue[0];
            const newWaitQueue = state.waitQueue.slice(1);
            newActiveCalls[repId]++;
            
            console.log(`Call ${nextCall} → Rep ${repId}  (${newActiveCalls[repId]}/${state.repCapacities[repId]})`);
            
            const finalAvailableReps = newActiveCalls[repId] < state.repCapacities[repId]
                ? [...state.availableReps, repId]
                : state.availableReps;
            
            return {
                ...state,
                activeCalls: newActiveCalls,
                waitQueue: newWaitQueue,
                availableReps: finalAvailableReps
            };
        }
        
        // No waiting calls, add rep back to available pool if it has capacity
        const finalAvailableReps = newActiveCalls[repId] < state.repCapacities[repId]
            ? [...state.availableReps, repId]
            : state.availableReps;
        
        return {
            ...state,
            activeCalls: newActiveCalls,
            availableReps: finalAvailableReps
        };
    },
    
    getState: (state) => ({
        activeCalls: [...state.activeCalls],
        availableReps: [...state.availableReps],
        waitingCalls: [...state.waitQueue]
    })
};

// Usage examples:

// Method 1: Closure-based (most common)
console.log("=== METHOD 1: Closure-based ===");
const lb1 = createLoadBalancer([2, 1, 3]);
lb1.incomingCall('A');
lb1.incomingCall('B');
lb1.incomingCall('C');
lb1.callEnds(0);
console.log(lb1.getState());

// Method 2: Functional with explicit state
console.log("\n=== METHOD 2: Functional with explicit state ===");
let state = LoadBalancerOps.init([2, 1, 3]);
state = LoadBalancerOps.incomingCall(state, 'A');
state = LoadBalancerOps.incomingCall(state, 'B');
state = LoadBalancerOps.incomingCall(state, 'C');
state = LoadBalancerOps.callEnds(state, 0);
console.log(LoadBalancerOps.getState(state));

// Method 3: Simple object with methods (most straightforward)
console.log("\n=== METHOD 3: Simple object with methods ===");
function makeLoadBalancer(capacities) {
    const state = {
        repCapacities: capacities,
        activeCalls: capacities.map(() => 0),
        availableReps: capacities.reduce((acc, cap, i) => cap > 0 ? [...acc, i] : acc, []),
        waitQueue: []
    };
    
    return {
        incomingCall(callId) {
            if (state.availableReps.length === 0) {
                state.waitQueue.push(callId);
                console.log(`Call ${callId} waiting (queue size: ${state.waitQueue.length})`);
                return;
            }
            
            const repId = state.availableReps.shift();
            state.activeCalls[repId]++;
            console.log(`Call ${callId} → Rep ${repId}  (${state.activeCalls[repId]}/${state.repCapacities[repId]})`);
            
            if (state.activeCalls[repId] < state.repCapacities[repId]) {
                state.availableReps.push(repId);
            }
        },
        
        callEnds(repId) {
            if (state.activeCalls[repId] === 0) {
                console.log(`Error: Rep ${repId} has no active calls`);
                return;
            }
            
            state.activeCalls[repId]--;
            console.log(`Rep ${repId} ended call. Active: ${state.activeCalls[repId]}/${state.repCapacities[repId]}`);
            
            if (state.waitQueue.length > 0) {
                const nextCall = state.waitQueue.shift();
                state.activeCalls[repId]++;
                console.log(`Call ${nextCall} → Rep ${repId}  (${state.activeCalls[repId]}/${state.repCapacities[repId]})`);
                
                if (state.activeCalls[repId] < state.repCapacities[repId]) {
                    state.availableReps.push(repId);
                }
            } else if (state.activeCalls[repId] < state.repCapacities[repId]) {
                state.availableReps.push(repId);
            }
        },
        
        getState() {
            return { ...state };
        }
    };
}

const lb3 = makeLoadBalancer([2, 1, 3]);
lb3.incomingCall('X');
lb3.incomingCall('Y');
lb3.incomingCall('Z');
lb3.callEnds(0);
console.log(lb3.getState());