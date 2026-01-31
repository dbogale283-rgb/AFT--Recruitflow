export const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return '---';
  
  // Try to create a date object
  const date = new Date(dateString);
  
  // Check if the date is valid
  if (isNaN(date.getTime())) return '---';

  // Return a clean format: "Jan 20, 2026"
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

// This ensures we only save the "YYYY-MM-DD" part to Google Sheets
export const cleanDateForStorage = (dateString: string | null | undefined): string | null => {
  if (!dateString) return null;
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return null;
  return date.toISOString().split('T')[0];
};