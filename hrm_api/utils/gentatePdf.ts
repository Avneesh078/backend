// utils/gentatePdf.ts
import puppeteer from "puppeteer";

const generatePDF = async (htmlContent: string, outputPath: string): Promise<void> => {
      try {
            const browser = await puppeteer.launch({
                  headless: true,
                  args: ['--no-sandbox', '--disable-setuid-sandbox'] 
            });
            const page = await browser.newPage();
            await page.setContent(htmlContent);
            await page.pdf({
                  path: outputPath,
                  format: 'A4',
                  printBackground: true
            });
            console.log("PDF generated successfully at:", outputPath);
            await browser.close();
      } catch (error) {
            console.error("Error generating PDF:", error);
            throw error;
      }
};

export default generatePDF;
