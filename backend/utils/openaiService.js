const Groq = require('groq-sdk');

class GroqService {
  constructor() {
    this.groq = new Groq({
      apiKey: process.env.GROQ_API_KEY || 'gsk_dummy_key'
    });
  }

  async generateAnswer(restaurantInfo, userQuestion) {
    try {
      const prompt = `
معلومات المطعم:

اسم المطعم: ${restaurantInfo.restaurantName}
التصنيف: ${restaurantInfo.category}

التفاصيل الكاملة:
${restaurantInfo.dataParagraph}

الأسئلة الشائعة:
${restaurantInfo.faqs.map(faq => `سؤال: ${faq.question}\nجواب: ${faq.answer}`).join('\n\n')}

---
سؤال الموظف: ${userQuestion}

أجب على السؤال باللغة العربية، باستخدام المعلومات الموجودة فقط.
أجب بطريقة مختصرة وواضحة، وكأنك تتحدث مع موظف كول سنتر.
لا تضيف معلومات غير موجودة في النص أعلاه.
`;

      const completion = await this.groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "أنت مساعد ذكي لموظفي كول سنتر المطاعم. مهمتك الإجابة على أسئلة الموظفين بناءً على معلومات المطعم المتوفرة فقط. أجب باللغة العربية بطريقة مختصرة وواضحة."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 500,
        temperature: 0.7
      });

      return completion.choices[0].message.content;
    } catch (error) {
      console.error('Groq API Error:', error.message);
      console.error('Error details:', error);
      
      // Check if it's an authentication error
      if (error.status === 401) {
        throw new Error('مفتاح Groq API غير صالح');
      }
      
      throw new Error('فشل في الاتصال بخدمة Groq');
    }
  }
}

module.exports = GroqService;
