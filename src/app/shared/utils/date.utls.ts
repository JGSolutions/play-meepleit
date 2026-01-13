export const getFormattedTodayDate = (): string => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export const previousDays = (days: number): { start: Date, end: Date } => {
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    startDate.setDate(startDate.getDate() - days);

    return { start: startDate, end: new Date() };
}

export const previousMonth = (): { start: Date, end: Date } => {
    // Get current date
    const now = new Date();

    // Get first day of current month (May 1, 2025)
    const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Get first day of previous month (April 1, 2025)
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    return {
        start: startOfLastMonth,
        end: startOfThisMonth
    };
}

export const previousMonthNameOnly = (): string => {
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

    return lastMonth.toLocaleString('default', { month: 'long' });
}
