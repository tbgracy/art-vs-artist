import { useRef } from "react";

export default function useCropper() {
    const minZoom = 1;
    const maxZoom = 10;

    const scale = useRef(1);
    const translation = useRef({ x: 0, y: 0 });

    const pointers = useRef(new Map<number, { x: number, y: number }>());

    function applyTransform(image: HTMLImageElement) {
        image.style.scale = `${scale.current}`;
        image.style.translate = `${translation.current.x}px ${translation.current.y}px`;
    }

    function zoomBy(image: HTMLImageElement, newScale: number) {
        scale.current = Math.min(maxZoom, Math.max(minZoom, newScale));
        applyTransform(image);
    }

    function measure() {
        const points = Array.from(pointers.current.values());
        const a = points[0];
        const b = points[1] ?? a;
        return {
            x: (a.x + b.x) / 2,
            y: (a.y + b.y) / 2,
            distance: Math.hypot(a.x - b.x, a.y - b.y),
        };
    }

    function startMovement(e: React.PointerEvent<HTMLImageElement>) {
        if (e.button !== 0) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    function endMovement(e: React.PointerEvent<HTMLImageElement>) {
        pointers.current.delete(e.pointerId);
    }

    function moveImage(e: React.PointerEvent<HTMLImageElement>) {
        if (!pointers.current.has(e.pointerId)) return;

        const before = measure();
        pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const after = measure();

        translation.current = {
            x: translation.current.x + after.x - before.x,
            y: translation.current.y + after.y - before.y,
        };

        const ratio = before.distance > 0 ? after.distance / before.distance : 1;
        zoomBy(e.currentTarget, scale.current * ratio);
    }

    function zoomImage(e: React.WheelEvent<HTMLImageElement>) {
        zoomBy(e.currentTarget, scale.current + (e.deltaY < 0 ? .1 : -.1));
    }

    return { startMovement, endMovement, moveImage, zoomImage };
}