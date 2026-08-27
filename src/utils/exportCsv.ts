import { AttendanceSummaryItem, AttendanceRecord } from '../types';

/**
 * Exports attendance records to CSV format with UTF-8 BOM for Khmer text support in MS Excel
 */
export function exportAttendanceToCsv(
  items: (AttendanceSummaryItem | AttendanceRecord)[],
  filename = 'attendance-report.csv'
): void {
  if (!items || items.length === 0) {
    alert('មិនមានទិន្នន័យសម្រាប់ទាញយកទេ (No data to export)');
    return;
  }

  // Headers in Khmer and English
  const headers = [
    'កាលបរិច្ឆេទ (Date)',
    'លេខកូដសម្គាល់ (Employee ID)',
    'គោត្តនាម-នាម (Full Name)',
    'ផ្នែក/ដេប៉ាតឺម៉ង់ (Department)',
    'តួនាទី (Position)',
    'ម៉ោងចូល (Check In)',
    'ម៉ោងចេញ (Check Out)',
    'ស្ថានភាព (Status)',
  ];

  const rows = items.map(item => {
    const isSummary = 'name' in item;
    const name = isSummary ? (item as AttendanceSummaryItem).name : (item as AttendanceRecord).employeeName;
    const date = item.date;
    const empId = item.empId;
    const department = item.department || '-';
    const position = item.position || '-';
    const checkIn = item.checkIn || 'មិនទាន់ស្កេន (No scan)';
    const checkOut = item.checkOut || '-';
    
    let statusText = 'អវត្តមាន (Absent)';
    if (item.status === 'PRESENT') statusText = 'វត្តមានទាន់ពេល (Present/On-Time)';
    else if (item.status === 'LATE') statusText = 'មកយឺត (Late)';

    return [
      `"${date}"`,
      `"${empId}"`,
      `"${name.replace(/"/g, '""')}"`,
      `"${department.replace(/"/g, '""')}"`,
      `"${position.replace(/"/g, '""')}"`,
      `"${checkIn}"`,
      `"${checkOut}"`,
      `"${statusText}"`,
    ].join(',');
  });

  // UTF-8 BOM (\uFEFF) ensures Excel handles Khmer Unicode properly
  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
