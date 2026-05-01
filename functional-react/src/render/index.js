import { commitFiber } from "./commitFiber.js";
import { createDomElement } from "./domElement.js";

let nextUnitOfWork = null;
let deletions = null;
let fiberTree = null
let currentTree = null;

export const render = (children, parent) => {
    fiberTree = {
        dom: parent,
        props: {},
        children: [children],
        alternate: currentTree
    };
    nextUnitOfWork = fiberTree;
    deletions = [];
    window.requestIdleCallback(workLoop);
}

const workLoop = (deadline) => {
    while((deadline.didTimeout || deadline.timeRemaining() > 0) && nextUnitOfWork) {
        nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
    }

    if(!nextUnitOfWork && fiberTree) {
        currentTree = commitFiber(fiberTree, deletions);
        fiberTree = null;
    }
}

const performUnitOfWork = (fiber) => {
    if(typeof fiber.type === "function"){
        updateFunctionComponent(fiber);
    } else {
        updateHostComponent(fiber);
    }
    
    if( fiber.child ) {
        return fiber.child;
    }

    while( fiber ) {
        if( fiber.sibling ) { 
            return fiber.sibling;
        }

        fiber = fiber.parent;
    }   

    return null;
}

const updateFunctionComponent = (fiber) => {
    const children = [fiber.type(fiber.props)];    
    reconcileChildren(fiber, children)
}

const updateHostComponent = (fiber) => {
    if( !fiber.dom ){
        fiber.dom = createDomElement(fiber);
    }

    reconcileChildren(fiber, fiber.children);
}

const reconcileChildren = (fiber, elements) => {
    if( !elements ) return;

    let oldFiber = fiber.alternate && fiber.alternate.child;
    let prevSibling = null;

    elements.forEach((element, index) => {
        let newFiber = null;
        const sameType = oldFiber && element.type === oldFiber.type;

        newFiber = {
            type: element.type,
            props: element.props,
            children: element.children,
            nodeValue: element.nodeValue,
            dom: sameType ? oldFiber.dom : null,
            parent: fiber,
            alternate: sameType ? oldFiber : null,
            effectTag: sameType ? "UPDATE" : "PLACEMENT"
        }
        
        if(oldFiber && !sameType) {
            oldFiber.effectTag = "DELETION";
            deletions.push(oldFiber);
        }

        if(oldFiber) {
            oldFiber = oldFiber.sibling;
        }
        
        if(index == 0) { 
            fiber.child = newFiber;
        } else {
            prevSibling.sibling = newFiber;
        }
        
        prevSibling = newFiber;
    })  
}
