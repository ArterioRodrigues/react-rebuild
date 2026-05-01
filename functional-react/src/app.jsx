import createFiber from "./render/createFiber.js"
import { render } from "./render/index.js"

function App(props) {
    return createFiber("h1", null, "Hi ", props.name) 
}

const element = createFiber(App, {name: "foo"});


const body = document.getElementById('root');
render(element, body);
