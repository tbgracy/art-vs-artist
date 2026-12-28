import html2canvas from "html2canvas";
import { useState } from "react";

export default function useSave() {
    const [isSaving, setIsSaving] = useState(false);

    function saveImage(e: React.MouseEvent, frame: HTMLElement) {
        setIsSaving(true);
        
        e.preventDefault();
        html2canvas(frame, {
            scale: 4,
            ignoreElements: (element) => element.tagName === 'LABEL'
        }).then((canvas) => {
            const downloadImageLink = document.createElement("a");
            document.body.appendChild(downloadImageLink);
            downloadImageLink.setAttribute("download", `artvsartist${(new Date).getFullYear()}`);
            downloadImageLink.href = canvas.toDataURL('image/png');
            downloadImageLink.click();
            downloadImageLink.remove();
        }).finally(() => {
            setIsSaving(false);
        })
    }

    return {saveImage, isSaving};
}