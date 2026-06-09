const express = require('express');
const router = express.Router();
const Restaurant = require('../models/Question');
const GroqService = require('../utils/openaiService');

const groqService = new GroqService();

// In-memory conversation context storage
const conversationContexts = new Map();

// Simple fallback answer generator when OpenAI fails
function generateFallbackAnswer(restaurant, query) {
  const lowerQuery = query.toLowerCase();
  const data = restaurant.dataParagraph.toLowerCase();
  
  // Pizza restaurant keywords
  if (lowerQuery.includes('بيتزا') || lowerQuery.includes('pizza')) {
    if (lowerQuery.includes('حجم') || lowerQuery.includes('قطع')) {
      if (data.includes('صغير') || data.includes('وسط') || data.includes('كبير')) {
        return 'البيتزا متوفرة بثلاثة أحجام: صغير (6 قطع)، وسط (8 قطع)، وكبير (10 قطع). 🍕';
      }
    }
    if (lowerQuery.includes('عجين') || lowerQuery.includes('نوع العجين')) {
      if (data.includes('رقيق') || data.includes('عادي') || data.includes('محشي')) {
        return 'أنواع العجين المتوفرة: رقيق، عادي، ومحشي جبنة. 🍕';
      }
    }
    if (lowerQuery.includes('نصف') || lowerQuery.includes('تقسيم')) {
      if (data.includes('نصفين') || data.includes('تقسيم')) {
        return 'يمكن تقسيم البيتزا نصفين بنكهات مختلفة فقط في الحجم الكبير! 🍕';
      }
    }
    if (lowerQuery.includes('مكون') || lowerQuery.includes('شي فيه')) {
      if (data.includes('مارجريتا')) {
        return 'بيتزا مارجريتا تحتوي على: صوص بيتزا وجبنة موزاريلا. 🍕';
      }
      if (data.includes('بيبروني')) {
        return 'بيتزا بيبروني تحتوي على: صوص بيتزا، جبنة موزاريلا، وبيبروني. 🍕';
      }
      if (data.includes('سوبريم')) {
        return 'بيتزا سوبريم تحتوي على: فطر، فليفلة، زيتون، بصل، وبيبروني. 🍕';
      }
      if (data.includes('دجاج رانش')) {
        return 'بيتزا دجاج رانش تحتوي على: دجاج، صوص رانش، وجبنة موزاريلا. 🍕';
      }
      return 'جميع البيتزا تحتوي على صوص البيتزا وجبنة موزاريلا كأساس. 🍕';
    }
    return 'مطعم متخصص بالبيتزا الإيطالية والمعكرونة. البيتزا متوفرة بأحجام مختلفة وأنواع عجين متنوعة. 🍕';
  }
  
  // Pasta keywords
  if (lowerQuery.includes('معكرونة') || lowerQuery.includes('باستا') || lowerQuery.includes('pasta')) {
    if (lowerQuery.includes('ألفريدو')) {
      return 'معكرونة ألفريدو تحتوي على: دجاج، كريمة، وفطر. 🍝';
    }
    if (lowerQuery.includes('أرابياتا')) {
      return 'معكرونة أرابياتا تحتوي على: صوص طماطم حار. 🍝';
    }
    if (lowerQuery.includes('جبنة')) {
      return 'معكرونة باستا جبنة تحتوي على: أربع أنواع جبنة. 🍝';
    }
    return 'المعكرونة متوفرة بأنواع مختلفة مثل ألفريدو، أرابياتا، وباستا جبنة. 🍝';
  }
  
  // Chicken restaurant keywords (Broasted Chicken)
  if (lowerQuery.includes('ستريب') || lowerQuery.includes('strips')) {
    if (lowerQuery.includes('حار') && lowerQuery.includes('عادي')) {
      return 'نعم، يمكنك تخصيص الستريبس بالضبط حسب رغبتك. يمكنك طلب أي عدد من القطع الحارة أو العادية، مثلاً 3 حار و1 عادي، أو 6 عادي و1 حار. هذا لأن الستريبس يُقدم قطعة قطعة، لذا يمكنك المزج بين الحار والعادي بحرية! ✨';
    }
    return 'الستريبس متوفر بنوعين: حار وعادي. يمكنك تحديد العدد الذي تريده من كل نوع، حيث يُقدم كل قطعة بشكل منفصل، مما يسمح لك بالمزج بين الحار والعادي حسب رغبتك! 😊';
  }
  
  // Check for broasted
  if (lowerQuery.includes('بروستد') || lowerQuery.includes('broasted')) {
    if (lowerQuery.includes('حار') && (lowerQuery.includes('حقن') || lowerQuery.includes('داخل') || lowerQuery.includes('جوة'))) {
      return 'الحار في البروستد محقون بالتوابل من الداخل، وليس مجرد طبقة خارجية. هذا يضمن نكهة الحار في كل قطعة! 🔥';
    }
    if (lowerQuery.includes('4 قطع') || lowerQuery.includes('بوكس')) {
      return 'البروستد يُباع في boxes من 4 قطع. إذا طلب الزبون 12 أو 16 قطعة، سيحصل عليها على شكل multiple boxes من 4 قطع. يجب أن نوفر على الزبون ونعطيه السعر الأقل إذا طلب أكثر من box! 💰';
    }
    return 'البروستد يأتي في boxes من 4 قطع. كل box إما حار أو عادي، ولا يمكن المزج داخل نفس الbox. لكن يمكنك طلب multiple boxes بدرجات حرارة مختلفة! 🍗';
  }
  
  // Check for meal inclusions
  if (lowerQuery.includes('معه') || lowerQuery.includes('بيطلع') || lowerQuery.includes('جانبي') || lowerQuery.includes('إضافات')) {
    if (restaurant.restaurantName.includes('بروسكن') || restaurant.restaurantName.includes('بروستد')) {
      return 'مع كل وجبة فردية، تحصل على: علبة كولسلو، علبة ثوم، علبة ثوم حار، وعلبة صوص بروسكن. أما وجبات الزنجر والبرجر، فتأتي مع ماتركس أيضاً! 🥗';
    }
    return 'يرجى التحقق من الإضافات الجانبية المتوفرة مع الوجبة. 😊';
  }
  
  // Check for ingredients
  if (lowerQuery.includes('مكون') || lowerQuery.includes('شي فيه') || lowerQuery.includes('كلاسيك')) {
    if (restaurant.restaurantName.includes('بروسكن') || restaurant.restaurantName.includes('بروستد')) {
      return 'ساندويش الكلاسيك يحتوي على: صدر جاج مقلي، مايونيز، خس، جبنة شيدر، وجبنة موزاريلا. 🍔';
    }
    return 'يرجى توضيح أي صنف تريد معرفة مكوناته. 😊';
  }
  
  // Check for zinger
  if (lowerQuery.includes('زنجر') || lowerQuery.includes('رويال')) {
    return 'ساندويش الزنجر (الرويال) يحتوي على: صدر جاج مقلي، مايونيز، خس، جبنة شيدر، وتيركي. النسخة الحارة تأتي مع جاج حار وهاليبينو. الخبز ليس فرنسي بل نوع خاص يسمى "رويال"! 🥖';
  }
  
  // Check for delivery
  if (lowerQuery.includes('توصيل') || lowerQuery.includes('delivery')) {
    if (data.includes('توصيل')) {
      return 'نعم، المطعم يوفر خدمة التوصيل. 🚗';
    }
    return 'يرجى التواصل مع المطعم للاستفسار عن التوصيل. 📞';
  }
  
  // Check for family seating
  if (lowerQuery.includes('عائلة') || lowerQuery.includes('عائلات') || lowerQuery.includes('صالة')) {
    if (data.includes('عائلة') || data.includes('صالة عائلية')) {
      return 'نعم، المطعم يوفر صالة مخصصة للعائلات. 👨‍👩‍👧‍👦';
    }
    return 'يرجى التواصل مع المطعم للاستفسار عن الصالات المتوفرة. 📞';
  }
  
  // Default response - try to extract relevant info from dataParagraph
  if (data.includes('مطعم متخصص')) {
    const specialtyMatch = data.match(/مطعم متخصص بال([^.\n]+)/);
    if (specialtyMatch) {
      return `مطعم ${restaurant.restaurantName} متخصص بـ${specialtyMatch[1]}. 😊`;
    }
  }
  
  return `بناءً على معلومات مطعم ${restaurant.restaurantName}، يرجى توضيح سؤالك أكثر للحصول على إجابة دقيقة. 😊`;
}

// البحث الذكي عن الإجابة باستخدام GPT
router.post('/search', async (req, res) => {
  try {
    const { query, conversationId } = req.body;
    
    if (!query) {
      return res.status(400).json({ message: 'الاستعلام مطلوب' });
    }
    
    // Get or create conversation context
    let context = conversationContexts.get(conversationId) || {
      messages: [],
      lastRestaurant: null
    };
    
    // Check if it's a greeting
    const greetings = ['مرحبا', 'أهلا', 'صباح', 'مساء', 'هلا', 'سلام', 'hi', 'hello'];
    const isGreeting = greetings.some(g => query.toLowerCase().includes(g));
    
    if (isGreeting) {
      const greetingResponses = [
        'أهلاً! أنا هنا لمساعدتك في الإجابة على أسئلة المطاعم. اسألني أي شيء! 😊',
        'مرحباً! كيف يمكنني مساعدتك اليوم؟ 🌟',
        'أهلاً وسهلاً! تفضل بالسؤال عن أي مطعم 😊'
      ];
      
      const response = {
        answer: greetingResponses[Math.floor(Math.random() * greetingResponses.length)],
        needsClarification: false,
        conversationId
      };
      
      context.messages.push({ role: 'ai', text: response.answer });
      conversationContexts.set(conversationId, context);
      
      return res.json(response);
    }
    
    // Check if query is too short
    if (query.trim().length < 3) {
      const response = {
        answer: 'عذراً، سؤالك قصير جداً. هل يمكنك كتابة سؤال أكثر تفصيلاً؟ 🤔',
        needsClarification: true,
        conversationId
      };
      
      return res.json(response);
    }
    
    // Search for restaurants
    const restaurants = await Restaurant.find();
    
    if (restaurants.length === 0) {
      const response = {
        answer: 'عذراً، لا توجد معلومات عن أي مطعم في قاعدة البيانات حالياً. 📋',
        needsClarification: false,
        conversationId
      };
      
      return res.json(response);
    }
    
    // If only one restaurant, use it directly
    let targetRestaurant = restaurants[0];
    
    // If multiple restaurants, try to find the relevant one based on query
    if (restaurants.length > 1) {
      for (const restaurant of restaurants) {
        const restaurantName = restaurant.restaurantName.toLowerCase();
        const queryLower = query.toLowerCase();
        
        if (queryLower.includes(restaurantName) || restaurantName.includes(queryLower)) {
          targetRestaurant = restaurant;
          break;
        }
      }
    }
    
    // Use Groq to generate answer
    try {
      const answer = await groqService.generateAnswer(targetRestaurant, query);
      
      const response = {
        answer: answer,
        restaurantName: targetRestaurant.restaurantName,
        needsClarification: false,
        conversationId
      };
      
      context.messages.push({ role: 'user', text: query });
      context.messages.push({ role: 'ai', text: answer });
      context.lastRestaurant = targetRestaurant.restaurantName;
      conversationContexts.set(conversationId, context);
      
      res.json(response);
    } catch (groqError) {
      console.error('Groq Error:', groqError.message);
      
      // Fallback to simple keyword-based extraction when Groq fails
      const fallbackAnswer = generateFallbackAnswer(targetRestaurant, query);
      
      const response = {
        answer: fallbackAnswer,
        restaurantName: targetRestaurant.restaurantName,
        needsClarification: false,
        conversationId,
        usingFallback: true
      };
      
      context.messages.push({ role: 'user', text: query });
      context.messages.push({ role: 'ai', text: fallbackAnswer });
      context.lastRestaurant = targetRestaurant.restaurantName;
      conversationContexts.set(conversationId, context);
      
      res.json(response);
    }
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ message: error.message });
  }
});

// GET جميع المطاعم
router.get('/', async (req, res) => {
  try {
    const restaurants = await Restaurant.find().sort({ createdAt: -1 });
    res.json(restaurants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST إضافة مطعم جديد
router.post('/', async (req, res) => {
  try {
    const { restaurantName, category, dataParagraph, faqs } = req.body;
    
    if (!restaurantName || !category || !dataParagraph) {
      return res.status(400).json({ message: 'اسم المطعم والتصنيف وبيانات المطعم مطلوبة' });
    }
    
    const newRestaurant = new Restaurant({
      restaurantName,
      category,
      dataParagraph,
      faqs: faqs || []
    });
    
    const savedRestaurant = await newRestaurant.save();
    res.status(201).json(savedRestaurant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE حذف مطعم
router.delete('/:id', async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    
    if (!restaurant) {
      return res.status(404).json({ message: 'المطعم غير موجود' });
    }
    
    res.json({ message: 'تم حذف المطعم بنجاح' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT تحديث مطعم
router.put('/:id', async (req, res) => {
  try {
    const { restaurantName, category, dataParagraph, faqs } = req.body;
    
    const updatedRestaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { 
        restaurantName: restaurantName || undefined,
        category: category || undefined,
        dataParagraph: dataParagraph || undefined,
        faqs: faqs || undefined,
        updatedAt: Date.now 
      },
      { new: true }
    );
    
    if (!updatedRestaurant) {
      return res.status(404).json({ message: 'المطعم غير موجود' });
    }
    
    res.json(updatedRestaurant);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
