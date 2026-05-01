let nextUnitOfWork = null;
let wipRoot = null;
let deletions = null;
let currentRoot = null;

const render = (element, parent) => {
    wipRoot = {
        dom: parent,
        props: {},
        children: [element],
        alternate: currentRoot,
    };
    deletions = [];
    nextUnitOfWork = wipRoot;
    window.requestIdleCallback(workLoop);
}

const createDomElement = (element) => {
    const {type, props, children } = element;

    const tag = type === "TEXT_ELEMENT"
        ? document.createTextNode(children)
        : document.createElement(type);
        
    updateDom(tag, {}, { props, children})

    return tag;
}

const updateDom = (dom, prevProps, nextProps) => {
    const { nProps, nextChildren } = nextProps;
    const { pProps, prevChildren } = prevProps; 
 
    Object.entries(pProps ?? {}).forEach(([prop, value]) => {
        if(prop.startsWith("on") && (!(prop in nextProps) || pProps[prop] !== nProps[prop])) {
            const eventType = prop.toLowerCase().substring(2);
            dom.removeEventListener(eventType, value);
        } 
    })
    
    Object.entries(pProps ?? {}).forEach(([prop, value]) => {
        if(!(prop in nextProps))
            dom[prop] = ""
    })

    Object.entries(nProps ?? {}).forEach(([prop, value]) => {
        if(!prop.startsWith("on"))
            dom[prop] = value;
    })

    Object.entries(nProps ?? {}).forEach(([prop, value]) => {
        if(prop.startsWith("on") && (pProps[prop] !== nProps[prop])) {
            const eventType = prop.toLowerCase().substring(2);
            dom.removeEventListener(eventType, value);
        } 
    })

}

const commitRoot = () => {
    deletions.forEach(commitWork);

    commitWork(wipRoot.child)
    currentRoot = wipRoot;
    wipRoot = null;
}

const commitWork = (fiber) => {
    if(!fiber) return
    
    const domParent = fiber.parent.dom;
    
    if(fiber.effectTag === "PLACEMENT" && fiber.dom != null)
        domParent.appendChild(fiber.dom);
    else if (fiber.effectTag === "UPDATE" && fiber.dom != null) {
        updateDom(
            fiber.dom,
            fiber.alternate.props,
            fiber.props
        )
    }
    else if(fiber.effectTag === "DELETION") 
        domParent.removeChild(fiber.dom);
    commitWork(fiber.child);
    commitWork(fiber.sibling);
}

const workLoop = (deadline) => {
    while((deadline.didTimeout || deadline.timeRemaining() > 0) && nextUnitOfWork) {
        nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
    }
    
    if(!nextUnitOfWork && wipRoot) {
        commitRoot();
    }
}

const performUnitOfWork = (fiber) => {
    const {dom, props, children } = fiber;

    if(!dom){
        fiber.dom = createDomElement(fiber);
    }
    reconcileChildren(fiber, children);

    if( fiber.child && fiber.type != "TEXT_ELEMENT" ) return fiber.child;

    while( fiber ) {
        if( fiber.sibling ) { 
            return fiber.sibling;
        }
        fiber = fiber.parent;
    }   

    return null;
}

const reconcileChildren = (wipFiber, elements) => {
    let index = 0;
    let oldFiber = wipFiber.alternate && wipFiber.alternate.child;
    let prevSibling = null;

    while ( index < elements.length || oldFiber != null) {
        const element = elements[index];
        let newFiber = null;

        const sameType = oldFiber && element && element.type === oldFiber.type;

        if(sameType) {
            newFiber = {
                type: oldFiber.type,
                props: element.props,
                children: element.children,
                dom: oldFiber.dom,
                parent: wipFiber,
                alternate: oldFiber,
                effectTag: "UPDATE",
            } 
        }
        if(element && !sameType) {
            newFiber = {
                type: element.type,
                props: element.props,
                children: element.children,
                dom: null,
                parent: wipFiber,
                alternate: null,
                effectTag: "PLACEMENT",
            }
        }
        if(oldFiber && !sameType) {   
            oldFiber.effectTag = "DELETION";
            deletions.push(oldFiber); 
        }

        if (oldFiber) {
            oldFiber = oldFiber.sibling;
        }

        if(index === 0) {
            wipFiber.child = newFiber;
        }
        else if (element) {
            prevSibling.sibling = newFiber;
        }

        prevSibling = newFiber;
        index += 1;
    }
}
 export default render;
