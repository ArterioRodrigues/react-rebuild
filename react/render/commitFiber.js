import { updateDomElement } from "./domElement.js";

export const commitFiber = (fiber, deletions) => {
    deletions.forEach(commitWork);
    commitWork(fiber);
    return fiber;
}

export const commitWork = (fiber) => {
    if(!fiber) return;
  

    let domParent = fiber.parent ? fiber.parent.dom : null;
    
    if(fiber.effectTag === "DELETION") {
        console.log("DELETION...")
        domParent?.removeChild(fiber.dom);
    }
    else if (fiber.effectTag === "PLACEMENT" && fiber.dom !== null) {
        console.log("PLACEMENT...")
        domParent?.appendChild(fiber.dom);
    }
    else if (fiber.effectTag === "UPDATE" && fiber.dom !== null) {
        console.log("UPDATING...")
        updateDomElement(fiber.dom, fiber.alternate.props, fiber.props);
    }
    commitWork(fiber.child);
    commitWork(fiber.sibling);
}
