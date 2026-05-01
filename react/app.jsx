import { createFiber } from "./render/createFiber.js"

function App(props) {
    return createFiber("h1", null, "Hi ", props.name) 
}

const element = createFiber(App, {name: "foo"})

console.log(element)
