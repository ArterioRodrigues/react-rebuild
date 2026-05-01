export const createDomElement = (element) => {
    const { type, props, children} = element;

    const tag = type === "TEXT_ELEMENT" 
        ? document.createTextNode("")
        : document.createElement(type);
    
    Object.entries(props ?? {}).forEach(([key, value]) => {
        if(key.startsWith("on") && typeof value === "function") {
            const eventType = key.toLowerCase().substring(2);
            tag.addEventListener(eventType, value);
        }
        else tag[key] = value;
    })

    return tag;
}

export const updateDomElement = (domTag, prevProps, nextProps) => {
    Object.entries(prevProps ?? {}).forEach(([key, value]) => {
        if(
            key.startsWith("on") &&
            typeof value === "function" &&
            (!(key in nextProps) || prevProps[key] !== nextProps[key]) 
        ){
            const eventType = key.toLowerCase().substring(2);
            domTag.removeEventListener(eventType, value);
        }
        else if (!(key in nextProps)) domTag[key] = "";
    })

    Object.entries(nextProps ?? {}).forEach(([key, value]) => {
        if(key.startsWith("on") && typeof value === "function") {
            const eventType = key.toLowerCase().substring(2);
            domTag.addEventListener(eventType, value);
        }
        else domTag[key] = value;
    })
}
