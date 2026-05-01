// src/render/createFiber.js
var createFiber = (elementName, properties, ...children) => {
  return {
    type: elementName,
    props: properties,
    children: children.map((child) => {
      return typeof child == "object" ? child : createTextElement(child);
    })
  };
};
var createTextElement = (text) => {
  return {
    "type": "TEXT_ELEMENT",
    props: { nodeValue: text },
    children: []
  };
};
var createFiber_default = createFiber;

// src/render/domElement.js
var createDomElement = (element2) => {
  const { type, props, children } = element2;
  const tag = type === "TEXT_ELEMENT" ? document.createTextNode("") : document.createElement(type);
  Object.entries(props ?? {}).forEach(([key, value]) => {
    if (key.startsWith("on") && typeof value === "function") {
      const eventType = key.toLowerCase().substring(2);
      tag.addEventListener(eventType, value);
    } else tag[key] = value;
  });
  return tag;
};
var updateDomElement = (domTag, prevProps, nextProps) => {
  Object.entries(prevProps ?? {}).forEach(([key, value]) => {
    if (key.startsWith("on") && typeof value === "function" && (!(key in nextProps) || prevProps[key] !== nextProps[key])) {
      const eventType = key.toLowerCase().substring(2);
      domTag.removeEventListener(eventType, value);
    } else if (!(key in nextProps)) domTag[key] = "";
  });
  Object.entries(nextProps ?? {}).forEach(([key, value]) => {
    if (key.startsWith("on") && typeof value === "function") {
      const eventType = key.toLowerCase().substring(2);
      domTag.addEventListener(eventType, value);
    } else domTag[key] = value;
  });
};

// src/render/commitFiber.js
var commitFiber = (fiber, deletions2) => {
  deletions2.forEach(commitWork);
  commitWork(fiber);
  return fiber;
};
var commitWork = (fiber) => {
  if (!fiber) return;
  console.log("COMMITING");
  console.log(fiber);
  let domParentFiber = fiber.parent;
  const domParent = domParentFiber.dom;
  if (fiber.effectTag === "DELETION") {
    console.log("DELETION...");
    domParent?.removeChild(fiber.dom);
  } else if (fiber.effectTag === "PLACEMENT" && fiber.dom !== null) {
    console.log("PLACEMENT...");
    domParent?.appendChild(fiber.dom);
  } else if (fiber.effectTag === "UPDATE" && fiber.dom !== null) {
    console.log("UPDATING...");
    updateDomElement(fiber.dom, fiber.alternate.props, fiber.props);
  }
  commitWork(fiber.child);
  commitWork(fiber.sibling);
};

// src/render/index.js
var nextUnitOfWork = null;
var deletions = null;
var fiberTree = null;
var currentTree = null;
var render = (children, parent) => {
  fiberTree = {
    dom: parent,
    props: {},
    children: [children],
    alternate: currentTree
  };
  nextUnitOfWork = fiberTree;
  deletions = [];
  window.requestIdleCallback(workLoop);
};
var workLoop = (deadline) => {
  while ((deadline.didTimeout || deadline.timeRemaining() > 0) && nextUnitOfWork) {
    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
  }
  if (!nextUnitOfWork && fiberTree) {
    currentTree = commitFiber(fiberTree, deletions);
    fiberTree = null;
  }
};
var performUnitOfWork = (fiber) => {
  if (typeof fiber.type === "function") {
    updateFunctionComponent(fiber);
  } else {
    updateHostComponent(fiber);
  }
  if (fiber.child) {
    return fiber.child;
  }
  while (fiber) {
    if (fiber.sibling) {
      return fiber.sibling;
    }
    fiber = fiber.parent;
  }
  return null;
};
var updateFunctionComponent = (fiber) => {
  const children = [fiber.type(fiber.props)];
  reconcileChildren(fiber, children);
};
var updateHostComponent = (fiber) => {
  if (!fiber.dom) {
    fiber.dom = createDomElement(fiber);
  }
  reconcileChildren(fiber, fiber.children);
};
var reconcileChildren = (fiber, elements) => {
  if (!elements) return;
  let oldFiber = fiber.alternate && fiber.alternate.child;
  let prevSibling = null;
  elements.forEach((element2, index) => {
    let newFiber = null;
    const sameType = oldFiber && element2.type === oldFiber.type;
    newFiber = {
      type: element2.type,
      props: element2.props,
      children: element2.children,
      nodeValue: element2.nodeValue,
      dom: sameType ? oldFiber.dom : null,
      parent: fiber,
      alternate: sameType ? oldFiber : null,
      effectTag: sameType ? "UPDATE" : "PLACEMENT"
    };
    if (oldFiber && !sameType) {
      oldFiber.effectTag = "DELETION";
      deletions.push(oldFiber);
    }
    if (oldFiber) {
      oldFiber = oldFiber.sibling;
    }
    if (index == 0) {
      fiber.child = newFiber;
    } else {
      prevSibling.sibling = newFiber;
    }
    prevSibling = newFiber;
  });
};

// src/app.jsx
function App(props) {
  return createFiber_default("h1", null, "Hi ", props.name);
}
var element = createFiber_default(App, { name: "foo" });
var body = document.getElementById("root");
render(element, body);
