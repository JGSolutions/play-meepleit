export const wrapLabel = (value: string, maxLength = 10): string => {
    const words = value.split(' ');
    let result = '';
    let line = '';
    words.forEach((word) => {
        if ((line + word).length > maxLength) {
            result += line.trim() + '\n';
            line = word + ' ';
        } else {
            line += word + ' ';
        }
    });
    result += line.trim();
    return result;
};
export const getNiceMax = (value: number, splitNumber: number): number => {
    if (value === 0) return splitNumber;
    return Math.ceil(value / splitNumber) * splitNumber;
};

const themeColorCache = new Map<string, string>();

export const getThemeColor = (variableName: string): string => {
    if (typeof window === 'undefined') return '';
    
    if (themeColorCache.has(variableName)) {
        return themeColorCache.get(variableName)!;
    }

    // Create a temporary element to resolve the CSS variable
    const temp = document.createElement('div');
    temp.style.color = `var(${variableName})`;
    temp.style.display = 'none';
    document.body.appendChild(temp);
    const resolvedColor = getComputedStyle(temp).color;
    document.body.removeChild(temp);
    
    themeColorCache.set(variableName, resolvedColor);
    return resolvedColor;
};
