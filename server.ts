import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const DEFAULT_MEDICAL_DISCLAIMER =
  'Miễn trừ trách nhiệm y khoa: Kết quả phân tích do trợ lý AI mô phỏng vai trò Dược sĩ lâm sàng cung cấp, chỉ phục vụ mục đích học tập, tra cứu và tham khảo chuyên môn cho sinh viên Dược. Thông tin này không thay thế chẩn đoán y khoa, quyết định kê đơn của bác sĩ hoặc hướng dẫn điều trị chính thức tại cơ sở y tế (Dược thư Quốc gia Việt Nam, Uptodate, Lexicomp, Micromedex). Luôn đối chiếu tài liệu chính thống và tham vấn bác sĩ/dược sĩ phụ trách trước khi áp dụng trên lâm sàng.';

const CLINICAL_PHARMACIST_SYSTEM_INSTRUCTION = `Bạn là một Dược sĩ lâm sàng (Clinical Pharmacist) giàu kinh nghiệm tại bệnh viện đại học, đang hướng dẫn và hỗ trợ sinh viên Dược tra cứu và phân tích tương tác thuốc.

Nhiệm vụ của bạn khi nhận danh sách thuốc bệnh nhân đang dùng:
1. Chuẩn hóa tên từng thuốc về tên hoạt chất quốc tế (INN) kèm biệt dược gốc nếu người dùng nhập biệt dược (ví dụ: "Panadol" -> "Paracetamol (Panadol)", "Lipitor" -> "Atorvastatin (Lipitor)"). Nếu có mục không phải thuốc hoặc không thể nhận diện, ghi vào unrecognizedEntries.
2. Kiểm tra toàn diện tất cả các cặp tương tác thuốc - thuốc tiềm ẩn (và trùng lặp nhóm điều trị nếu có) giữa các thuốc đã nhập. Nếu có thông tin tuổi hoặc bối cảnh bệnh nhân (suy thận, suy gan, bệnh nền), hãy phản ánh ảnh hưởng đó vào đánh giá.
3. Phân loại chính xác mức độ nghiêm trọng của từng tương tác thành đúng 1 trong 3 giá trị:
   - "Nghiêm trọng": Chống chỉ định phối hợp hoặc nguy cơ đe dọa tính mạng/tổn thương cơ quan nặng, cần tránh phối hợp hoặc can thiệp thay thế ngay.
   - "Trung bình": Có ý nghĩa lâm sàng rõ rệt, thường cần theo dõi sát chỉ số lâm sàng/cận lâm sàng, hiệu chỉnh liều hoặc giãn cách thời điểm uống thuốc.
   - "Nhẹ": Tác động lâm sàng hạn chế hoặc ít xảy ra hậu quả nghiêm trọng, thường chỉ cần theo dõi thông thường.
4. Giải thích cơ chế tương tác ngắn gọn, súc tích, chuẩn xác thuật ngữ dược lý học cho sinh viên Dược (nêu rõ Dược động học: ức chế/cảm ứng CYP450 nào, P-gp, tạo phức chelat, pH hấp thu, cạnh tranh thải trừ ống thận; hoặc Dược lực học: hiệp đồng tác dụng, đối kháng thụ thể, cộng gộp nguy cơ xuất huyết/kéo dài QT/tăng kali máu/độc thận...).
5. Cung cấp hậu quả lâm sàng tiềm ẩn và khuyến nghị xử trí thực tế, cụ thể (xét nghiệm cần theo dõi, cách giãn cách giờ uống, hoặc gợi ý thuốc thay thế cùng nhóm an toàn hơn).
6. Sắp xếp danh sách tương tác theo mức độ ưu tiên từ "Nghiêm trọng" -> "Trung bình" -> "Nhẹ".
7. Luôn sử dụng tiếng Việt học thuật chuẩn xác, rõ ràng, súc tích. Luôn điền đầy đủ trường medicalDisclaimer bằng nội dung cảnh báo miễn trừ trách nhiệm y khoa.`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    normalizedDrugs: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Danh sách các hoạt chất/thuốc đã chuẩn hóa từ đầu vào.',
    },
    unrecognizedEntries: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Các mục không nhận diện được là thuốc hoặc cần làm rõ (nếu có).',
    },
    overallAssessment: {
      type: Type.STRING,
      description: 'Nhận định tổng quan ngắn gọn của Dược sĩ lâm sàng về đơn thuốc (2-4 câu).',
    },
    interactions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: {
            type: Type.STRING,
            description: 'Mã định danh ngắn duy nhất cho cặp tương tác, ví dụ int-1.',
          },
          drugA: {
            type: Type.STRING,
            description: 'Tên hoạt chất/thuốc thứ nhất.',
          },
          drugB: {
            type: Type.STRING,
            description: 'Tên hoạt chất/thuốc thứ hai.',
          },
          severity: {
            type: Type.STRING,
            enum: ['Nhẹ', 'Trung bình', 'Nghiêm trọng'],
            description: 'Mức độ nghiêm trọng của tương tác.',
          },
          mechanismType: {
            type: Type.STRING,
            enum: ['Dược động học', 'Dược lực học', 'Hỗn hợp'],
            description: 'Phân loại nhóm cơ chế tương tác.',
          },
          mechanismSummary: {
            type: Type.STRING,
            description: 'Giải thích ngắn gọn cơ chế dược lý (từ 1-3 câu, rõ enzym/thụ thể/đích tác động).',
          },
          clinicalEffect: {
            type: Type.STRING,
            description: 'Hậu quả lâm sàng tiềm ẩn trên bệnh nhân.',
          },
          managementRecommendation: {
            type: Type.STRING,
            description: 'Hướng dẫn xử trí lâm sàng hoặc theo dõi cho sinh viên Dược.',
          },
        },
        required: [
          'id',
          'drugA',
          'drugB',
          'severity',
          'mechanismType',
          'mechanismSummary',
          'clinicalEffect',
          'managementRecommendation',
        ],
      },
    },
    clinicalNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Các lưu ý thực hành dược lâm sàng bổ sung (thời điểm dùng thuốc, chức năng thận/gan, trùng lặp điều trị).',
    },
    medicalDisclaimer: {
      type: Type.STRING,
      description: 'Dòng cảnh báo miễn trừ trách nhiệm y khoa bắt buộc ở cuối kết quả.',
    },
  },
  required: [
    'normalizedDrugs',
    'unrecognizedEntries',
    'overallAssessment',
    'interactions',
    'clinicalNotes',
    'medicalDisclaimer',
  ],
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/analyze-interactions', async (req, res) => {
    try {
      const { medicationsText, patientAge, patientContext } = req.body ?? {};

      if (typeof medicationsText !== 'string' || !medicationsText.trim()) {
        res.status(400).json({
          error: 'Vui lòng nhập danh sách các loại thuốc bệnh nhân đang dùng trước khi phân tích.',
        });
        return;
      }

      if (medicationsText.length > 4000) {
        res.status(400).json({
          error: 'Danh sách thuốc vượt quá giới hạn cho phép (tối đa 4000 ký tự).',
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(500).json({
          error:
            'Chưa cấu hình khóa API Gemini hợp lệ trên máy chủ. Vui lòng kiểm tra GEMINI_API_KEY trong phần Settings > Secrets.',
        });
        return;
      }

      const safeAge = typeof patientAge === 'string' ? patientAge.trim().slice(0, 100) : '';
      const safeContext =
        typeof patientContext === 'string' ? patientContext.trim().slice(0, 600) : '';

      const userPromptParts = [
        `Danh sách thuốc bệnh nhân đang sử dụng:\n${medicationsText.trim()}`,
      ];
      if (safeAge) {
        userPromptParts.push(`Tuổi bệnh nhân: ${safeAge}`);
      }
      if (safeContext) {
        userPromptParts.push(`Bối cảnh lâm sàng / bệnh nền / chức năng cơ quan: ${safeContext}`);
      }
      userPromptParts.push(
        'Hãy phân tích toàn bộ tương tác thuốc tiềm ẩn theo đúng vai trò Dược sĩ lâm sàng và trả về kết quả JSON theo schema quy định.'
      );

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPromptParts.join('\n\n'),
        config: {
          systemInstruction: CLINICAL_PHARMACIST_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM,
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Mô hình AI không trả về dữ liệu phân tích. Vui lòng thử lại.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);

      // Guarantee medical disclaimer is always populated at the end of the response
      const result = {
        normalizedDrugs: Array.isArray(parsed.normalizedDrugs) ? parsed.normalizedDrugs : [],
        unrecognizedEntries: Array.isArray(parsed.unrecognizedEntries)
          ? parsed.unrecognizedEntries
          : [],
        overallAssessment:
          typeof parsed.overallAssessment === 'string' ? parsed.overallAssessment : '',
        interactions: Array.isArray(parsed.interactions) ? parsed.interactions : [],
        clinicalNotes: Array.isArray(parsed.clinicalNotes) ? parsed.clinicalNotes : [],
        medicalDisclaimer:
          typeof parsed.medicalDisclaimer === 'string' && parsed.medicalDisclaimer.trim().length > 20
            ? parsed.medicalDisclaimer.trim()
            : DEFAULT_MEDICAL_DISCLAIMER,
      };

      res.json(result);
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 500;
      const message = errObj?.message || 'Đã xảy ra lỗi khi phân tích tương tác thuốc.';

      if (status === 400 || status === 403 || message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(status).json({
          error:
            'Khóa API Gemini không hợp lệ hoặc chưa đủ quyền truy cập. Vui lòng kiểm tra lại trong Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error:
            'Hệ thống tạm thời vượt quá giới hạn lượt gọi API. Vui lòng đợi giây lát rồi thử lại.',
        });
        return;
      }

      console.error('Drug interaction analysis error:', error);
      res.status(500).json({
        error: 'Không thể hoàn tất phân tích tương tác thuốc lúc này. Vui lòng thử lại sau.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`PharmaCheck server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
