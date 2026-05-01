const createFiber = (elementName, properties, ...children) => {
    return {
        type: elementName,
        props: properties,
        children:
            children.map((child) => {
                return typeof child == "object"
                    ? child
                    : createTextElement(child);
            })
    }
}

const createTextElement = (text) => {
    return {
        "type": "TEXT_ELEMENT",
        props: {
            nodeValue: text,
        },
        children: [],
    }
}

export default createFiber;

