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

export const parseMonthFilter = (filter: string): { month: number | null, year: number | null } => {
    // Split by hyphen
    const parts = filter.toLowerCase().split('-');

    if (parts.length !== 2) {
        console.error('Invalid month filter format');
        return { month: null, year: null };
    }

    const monthStr = parts[0];
    const yearStr = parts[1];

    // Map full month names to numbers
    const monthMap: Record<string, number> = {
        'january': 1,
        'february': 2,
        'march': 3,
        'april': 4,
        'may': 5,
        'june': 6,
        'july': 7,
        'august': 8,
        'september': 9,
        'october': 10,
        'november': 11,
        'december': 12
    };

    const month = monthMap[monthStr];
    const year = parseInt(yearStr);

    if (!month || isNaN(year)) {
        console.error('Invalid month or year');
        return { month: null, year: null };
    }

    return { month, year };
};

export const fetchDataForMonth = (year: number, month: number) => {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    return { start: startDate, end: endDate };
}
