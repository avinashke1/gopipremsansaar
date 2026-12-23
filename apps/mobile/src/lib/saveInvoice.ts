// The invoice as a PDF in Downloads. Phones below Android 10 (and web) get the print screen, where "Save as PDF" is a choice.
import { requireOptionalNativeModule } from 'expo';
import { printAsync, printToFileAsync } from 'expo-print';

const downloads = requireOptionalNativeModule<{ savePdf(uri: string, name: string): Promise<string | null> }>('SaveDownload');

/** The saved file's name, or null when the print screen took over. */
export async function saveInvoice(html: string, orderNumber: string) {
  if (downloads) {
    const { uri } = await printToFileAsync({ html });
    const saved = await downloads.savePdf(uri, `Invoice-${orderNumber}.pdf`);
    if (saved) return saved;
  }
  await printAsync({ html });
  return null;
}
