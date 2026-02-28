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
