const mockAddImage = jest.fn();

jest.mock('html2canvas', () => jest.fn(() => Promise.resolve({
  width: 680,
  height: 720,
  toDataURL: () => 'data:image/png;base64,report',
})));

jest.mock('jspdf', () => ({
  jsPDF: jest.fn(() => ({
    internal: {
      pageSize: {
        getWidth: () => 595,
        getHeight: () => 842,
      },
    },
    addImage: mockAddImage,
    output: () => new Blob(['pdf'], { type: 'application/pdf' }),
  })),
}));

import html2canvas from 'html2canvas';
import { createResultPdf } from './pdf';

test('gera o PDF a partir do relatório renderizado', async () => {
  const element = document.createElement('main');
  const pdf = await createResultPdf(element);

  expect(pdf.type).toBe('application/pdf');
  expect(pdf.size).toBeGreaterThan(0);
  expect(html2canvas).toHaveBeenCalledWith(element, expect.objectContaining({
    backgroundColor: '#f4f5f7',
  }));
  expect(mockAddImage).toHaveBeenCalled();
});
