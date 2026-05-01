import createFiber  from "./render/createFiber.js";
import { render } from "./render/index.js";
import { createDomElement } from "./render/domElement.js"

const App = () => {
    console.log("App starting");

    let h1 = createFiber("h1", { id: "tag", onHover: () => console.log("click")}, "BreadCrumb");
    const ul = createFiber("ul", null,
        createFiber("li", null, "2 lb salmon"),
        createFiber("li", null, "5 sprigs fresh rosemary"),
        createFiber("li", null, "2 tablespoons olive oil"),
        createFiber("li", null, "2 small lemons"),
        createFiber("li", null, "2 teaspoon kosher salt"),
        createFiber("li", null, "4 cloves of chopped garlic"),
    )
    const div = createFiber("div", null, 
        createFiber("h1", null, 
            createFiber("p", null, "This is a paragraph element"),
            createFiber("a", null , "This is a link <a> element")
        ),
        createFiber("h2", null, "This is h2 element")
    );
    const ul2 = createFiber("ul", null,
        createFiber("li", null, "2 lb salmon"),
        createFiber("li", null, "5 sprigs fresh rosemary"),
        createFiber("li", null, "2 tablespoons olive oil"),
        createFiber("li", null, "2 small lemons"),
        createFiber("li", null, "2 teaspoon kosher salt"),
        createFiber("li", null, "4 cloves of chopped garlic"),
        createFiber("li", null, "2 lb salmon"),
        createFiber("li", null, "5 sprigs fresh rosemary"),
        createFiber("li", null, "2 tablespoons olive oil"),
        createFiber("li", null, "2 small lemons"),
        createFiber("li", null, "2 teaspoon kosher salt"),
        createFiber("li", null, "4 cloves of chopped garlic"),
    )

    const body = document.getElementById('App');
    const pre = document.createElement("pre");

    render(h1, body);
    setTimeout(() => {
        console.log("..........................")
        h1 = createFiber("h1", { id: "tag", className: "p3"}, "rendering");
        render(h1, body);
    }, 1000)
    setTimeout(() => {
        console.log("..........................")
        render(div, body);
    }, 2000)
    setTimeout(() => {
        console.log("..........................")
        render(ul, body);
    }, 3000)
    setTimeout(() => {
        console.log("..........................")
        render(ul2, body);
    }, 4000)
}
App();
