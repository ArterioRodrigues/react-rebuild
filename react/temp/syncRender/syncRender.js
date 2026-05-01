const renderElement = (element) => {
    const {type, props: { props, children } } = element;
    
    if ( type === "TEXT_ELEMENT") return document.createTextNode(children);    
    const tag = document.createElement(type);
    

    Object.entries(props ?? []).forEach(([prop, value]) => {
        tag[prop] = value;
    });

    children.forEach(( child ) => {
        tag.appendChild(renderElement(child))
    });

    return tag;
}

const render = (element, parent) => {
    parent.appendChild(renderElement(element));
}

export default render; 
