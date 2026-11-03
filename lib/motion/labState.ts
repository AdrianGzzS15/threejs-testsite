export const labState = {
    rotation: 0, 
    zoom: 6 
};

let invalidate: (() => void) | null = null;
export const setLabInvalidate = (fn: (() => void) | null) => { invalidate = fn; };
export const requestLabFrame = () => invalidate?.();
