// Intelligent Query Analyzer for Arabic Chatbot
// Analyzes user queries to extract intent, detect missing information, and generate clarifying questions

class QueryAnalyzer {
  constructor() {
    // Friendly greeting responses based on time of day
    this.greetings = {
      morning: ['صباح الخير! ☀️', 'صباح النور! 🌅', 'أهلاً صباحاً! 🌞'],
      afternoon: [ 'مرحباً! 👋', 'أهلاً وسهلاً! ✨'],
      evening: ['مساء الخير! 🌙', 'مساء النور! 🌆', 'أهلاً مساءً! 🌃'],
      general: ['أهلاً! 🌟', 'مرحباً بك! 😊', 'يسعدني مساعدتك! 💫', 'أهلاً وسهلاً! 👋']
    };
    
    // Friendly clarification phrases
    this.clarificationPhrases = [
      'فهمت جزء من سؤالك، لكن أحتاج توضيح بسيط',
      'سؤالك مثير للاهتمام! دعني أسألك:',
      'أريد أن أكون دقيقاً في إجابتي، هل يمكنك:',
      'لأتمكن من مساعدتك بشكل أفضل، أحتاج معرفة:',
      'شكراً على سؤالك! لتقديم إجابة دقيقة، هل يمكنك توضيح:'
    ];
    
    // Follow-up questions for different scenarios
    this.followUpQuestions = {
      area: [
        'في أي منطقة تبحث؟ 🤔',
        'هل يمكنك تحديد المنطقة؟ 📍',
        'ما هي المنطقة التي تهمك؟ 🗺️'
      ],
      type: [
        'ما نوع المكان الذي تبحث عنه؟ 🏢',
        'هل تبحث عن مطاعم، فنادق، أم شيء آخر؟ 🍽️',
        'ما هو النوع المحدد الذي تريده؟ 🎯'
      ],
      general: [
        'هل يمكنك إضافة المزيد من التفاصيل؟ 📝',
        'دعني أسألك: ما الذي تبحث عنه بالضبط؟ 🔍',
        'يمكنك توضيح المزيد لأتمكن من مساعدتك بشكل أفضل 💡'
      ]
    };
    
    // Keywords for different categories
    this.categoryKeywords = {
      restaurants: ['مطاعم', 'مطعم', 'أكل', 'طعام', 'وجبة'],
      hotels: ['فنادق', 'فندق', 'سكن', 'إقامة'],
      schools: ['مدارس', 'مدرسة', 'تعليم'],
      hospitals: ['مستشفيات', 'مستشفى', 'عيادات', 'طبي'],
      banks: ['بنوك', 'بنك', 'صرف'],
      areas: ['خلدا', 'صويلح', 'دوار', 'عمان', 'الأردن', 'abdoun', 'sweileh']
    };
  }

  // Get appropriate greeting based on time
  getGreeting() {
    const hour = new Date().getHours();
    let greetings;
    
    if (hour >= 5 && hour < 12) {
      greetings = this.greetings.morning;
    } else if (hour >= 12 && hour < 17) {
      greetings = this.greetings.afternoon;
    } else if (hour >= 17 && hour < 21) {
      greetings = this.greetings.evening;
    } else {
      greetings = this.greetings.general;
    }
    
    return greetings[Math.floor(Math.random() * greetings.length)];
  }

  // Detect category from query
  detectCategory(query) {
    const lowerQuery = query.toLowerCase();
    
    for (const [category, keywords] of Object.entries(this.categoryKeywords)) {
      for (const keyword of keywords) {
        if (lowerQuery.includes(keyword) || keyword.includes(lowerQuery)) {
          return category;
        }
      }
    }
    
    return null;
  }

  // Extract keywords from user query
  extractKeywords(query) {
    const words = query.split(/\s+/);
    const keywords = [];
    
    const stopWords = ['في', 'من', 'على', 'إلى', 'عن', 'مع', 'هذا', 'هذه', 'ذلك', 'تلك', 'ال', 'و', 'أو', 'ثم', 'هل', 'كم', 'ما'];
    
    words.forEach(word => {
      const cleanWord = word.replace(/[^\u0600-\u06FFa-zA-Z0-9]/g, '').toLowerCase();
      if (cleanWord.length > 2 && !stopWords.includes(cleanWord)) {
        keywords.push(cleanWord);
      }
    });
    
    return keywords;
  }

  // Detect intent from query
  detectIntent(query) {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('كم') || lowerQuery.includes('عدد') || lowerQuery.includes('كثير') || lowerQuery.includes('قليل')) {
      return 'count';
    }
    if (lowerQuery.includes('أين') || lowerQuery.includes('مكان') || lowerQuery.includes('موقع') || lowerQuery.includes('وين') || lowerQuery.includes('فين')) {
      return 'location';
    }
    if (lowerQuery.includes('ما') || lowerQuery.includes('ما هو') || lowerQuery.includes('ماذا') || lowerQuery.includes('اش')) {
      return 'information';
    }
    if (lowerQuery.includes('هل') || lowerQuery.includes('يوجد') || lowerQuery.includes('فيه') || lowerQuery.includes('عندك')) {
      return 'existence';
    }
    if (lowerQuery.includes('كيف') || lowerQuery.includes('طريقة') || lowerQuery.includes('وصل')) {
      return 'how';
    }
    if (lowerQuery.includes('لماذا') || lowerQuery.includes('ليش') || lowerQuery.includes('سبب')) {
      return 'why';
    }
    if (lowerQuery.includes('متى') || lowerQuery.includes('وقت') || lowerQuery.includes('ساعة')) {
      return 'when';
    }
    
    return 'general';
  }

  // Check if query is a greeting
  isGreeting(query) {
    const greetings = ['مرحبا', 'أهلا', 'صباح', 'مساء', 'هلا', 'سلام', 'hi', 'hello'];
    const lowerQuery = query.toLowerCase();
    
    return greetings.some(g => lowerQuery.includes(g));
  }

  // Generate friendly response for greetings
  generateGreetingResponse() {
    const greeting = this.getGreeting();
    const followUps = [
      'كيف يمكنني مساعدتك اليوم؟ 😊',
      'أنا هنا لمساعدتك! اسألني أي شيء 🌟',
      'ما الذي تبحث عنه؟ أنا هنا للمساعدة 💫',
      'تفضل، اسألني ما تريد! 👋'
    ];
    
    return `${greeting} ${followUps[Math.floor(Math.random() * followUps.length)]}`;
  }

  // Generate clarifying question based on missing info
  generateClarifyingQuestion(category, context) {
    const greeting = this.getGreeting();
    const clarification = this.clarificationPhrases[Math.floor(Math.random() * this.clarificationPhrases.length)];
    
    // Check if there's context from previous messages
    if (context && context.messages && context.messages.length > 0) {
      const lastUserMessage = context.messages[context.messages.length - 1];
      const lastQuery = lastUserMessage.text.toLowerCase();
      
      // If user mentioned a place but missing details
      if (lastQuery.includes('مطعم') || lastQuery.includes('فندق')) {
        const detailQuestions = [
          'ما هي المنطقة التي تبحث عنها؟ 📍',
          'هل يمكنك ذكر اسم المكان بالتحديد؟ 🎯',
          'ما المعلومات التي تحتاجها عن هذا المكان؟ 💡'
        ];
        return `${greeting} ${clarification} - ${detailQuestions[Math.floor(Math.random() * detailQuestions.length)]}`;
      }
      
      // If user mentioned an area but missing type
      if (lastQuery.includes('خلدا') || lastQuery.includes('صويلح') || lastQuery.includes('عمان')) {
        const typeQuestions = [
          'ما نوع المكان الذي تبحث عنه في هذه المنطقة؟ 🏢',
          'هل تبحث عن مطاعم، فنادق، أم خدمات أخرى؟ 🍽️',
          'ما الذي تريد معرفته عن هذه المنطقة؟ 🗺️'
        ];
        return `${greeting} ${clarification} - ${typeQuestions[Math.floor(Math.random() * typeQuestions.length)]}`;
      }
    }
    
    if (category === 'restaurants' || category === 'hotels' || category === 'schools') {
      const areaQuestion = this.followUpQuestions.area[Math.floor(Math.random() * this.followUpQuestions.area.length)];
      return `${greeting} ${clarification} - ${areaQuestion}`;
    }
    
    if (category === 'areas') {
      const typeQuestion = this.followUpQuestions.type[Math.floor(Math.random() * this.followUpQuestions.type.length)];
      return `${greeting} ${clarification} - ${typeQuestion}`;
    }
    
    const generalQuestion = this.followUpQuestions.general[Math.floor(Math.random() * this.followUpQuestions.general.length)];
    return `${greeting} ${clarification} - ${generalQuestion}`;
  }

  // Calculate similarity between strings
  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  // Levenshtein distance
  levenshteinDistance(str1, str2) {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  // Extract specific information from data paragraph based on query
  extractRelevantInfo(query, dataParagraph) {
    const lowerQuery = query.toLowerCase();
    const lowerParagraph = dataParagraph.toLowerCase();
    
    // Phone number extraction
    if (lowerQuery.includes('رقم') || lowerQuery.includes('تلفون') || lowerQuery.includes('هاتف') || lowerQuery.includes('اتصال') || lowerQuery.includes('تواصل') || lowerQuery.includes('كيف اواصل')) {
      const phoneMatch = dataParagraph.match(/(?:أرقام التواصل|رقم الهاتف|هاتف|تلفون):\s*\n([\s\S]*?)(?=\n\n|\n[أ-إ])/i);
      if (phoneMatch) {
        return phoneMatch[1].trim();
      }
      // Try to find phone numbers directly
      const phoneNumbers = dataParagraph.match(/\d{2,3}-?\d{7,8}/g);
      if (phoneNumbers && phoneNumbers.length > 0) {
        return phoneNumbers.join('\n');
      }
    }
    
    // Address extraction
    if (lowerQuery.includes('عنوان') || lowerQuery.includes('مكان') || lowerQuery.includes('موقع') || lowerQuery.includes('وين') || lowerQuery.includes('فين') || lowerQuery.includes('موجود')) {
      const addressMatch = dataParagraph.match(/(?:العنوان|الموقع):\s*(.+?)(?:\n|$)/i);
      if (addressMatch) {
        return addressMatch[1].trim();
      }
    }
    
    // Working hours extraction - including closing time
    if (lowerQuery.includes('وقت') || lowerQuery.includes('ساعة') || lowerQuery.includes('عمل') || lowerQuery.includes('دوام') || lowerQuery.includes('بسكر') || lowerQuery.includes('يفتح') || lowerQuery.includes('يغلق') || lowerQuery.includes('متى') || lowerQuery.includes('متى يفتح') || lowerQuery.includes('متى يغلق')) {
      const hoursMatch = dataParagraph.match(/(?:أوقات العمل|ساعات العمل):\s*\n([\s\S]*?)(?=\n\n|\n[أ-إ])/i);
      if (hoursMatch) {
        return hoursMatch[1].trim();
      }
    }
    
    // Services extraction
    if (lowerQuery.includes('خدم') || lowerQuery.includes('ميز') || lowerQuery.includes('شي يقدم') || lowerQuery.includes('بيقدم') || lowerQuery.includes('يعمل')) {
      const servicesMatch = dataParagraph.match(/(?:الخدمات|المميزات):\s*\n([\s\S]*?)(?=\n\n|\n[أ-إ])/i);
      if (servicesMatch) {
        return servicesMatch[1].trim();
      }
    }
    
    // Delivery time extraction
    if (lowerQuery.includes('توصيل') && !lowerQuery.includes('رسوم') && !lowerQuery.includes('سعر')) {
      const deliveryMatch = dataParagraph.match(/(?:مدة التوصيل|وقت التوصيل):\s*(.+?)(?:\n|$)/i);
      if (deliveryMatch) {
        return deliveryMatch[1].trim();
      }
    }
    
    // Delivery fees extraction
    if (lowerQuery.includes('رسوم') || lowerQuery.includes('سعر التوصيل') || lowerQuery.includes('كم التوصيل') || lowerQuery.includes('كم يكلف')) {
      const feesMatch = dataParagraph.match(/(?:رسوم التوصيل|سعر التوصيل):\s*\n([\s\S]*?)(?=\n\n|\n[أ-إ])/i);
      if (feesMatch) {
        return feesMatch[1].trim();
      }
    }
    
    // Minimum order extraction
    if (lowerQuery.includes('حد أدنى') || lowerQuery.includes('أقل طلب') || lowerQuery.includes('كم اقل') || lowerQuery.includes('اقل مبلغ')) {
      const minMatch = dataParagraph.match(/(?:الحد الأدنى للطلب|أقل طلب):\s*(.+?)(?:\n|$)/i);
      if (minMatch) {
        return minMatch[1].trim();
      }
    }
    
    // Popular dishes extraction
    if (lowerQuery.includes('أطباق') || lowerQuery.includes('وجبات') || lowerQuery.includes('مأكولات') || lowerQuery.includes('اكل') || lowerQuery.includes('طعام') || lowerQuery.includes('يباع') || lowerQuery.includes('لديهم')) {
      const dishesMatch = dataParagraph.match(/(?:الأطباق الأكثر طلبًا|الأطباق الشهيرة):\s*\n([\s\S]*?)(?=\n\n|\n[أ-إ])/i);
      if (dishesMatch) {
        return dishesMatch[1].trim();
      }
    }
    
    // Payment methods extraction
    if (lowerQuery.includes('دفع') || lowerQuery.includes('فيزا') || lowerQuery.includes('كاش') || lowerQuery.includes('نقد') || lowerQuery.includes('ماستر') || lowerQuery.includes('كيف ادفع')) {
      const paymentMatch = dataParagraph.match(/(?:طرق الدفع|وسائل الدفع):\s*\n([\s\S]*?)(?=\n\n|\n[أ-إ])/i);
      if (paymentMatch) {
        return paymentMatch[1].trim();
      }
    }
    
    // Parking extraction
    if (lowerQuery.includes('مواقف') || lowerQuery.includes('وقاف') || lowerQuery.includes('سيارات') || lowerQuery.includes('ارك')) {
      const parkingMatch = dataParagraph.match(/(?:مواقف سيارات|مواقف):\s*(.+?)(?:\n|$)/i);
      if (parkingMatch) {
        return parkingMatch[1].trim();
      }
    }
    
    // Family service extraction
    if (lowerQuery.includes('عائلة') || lowerQuery.includes('عائلات') || lowerQuery.includes('أطفال') || lowerQuery.includes('عائلي')) {
      const familyMatch = dataParagraph.match(/(?:خدمة العائلات|عائلات):\s*(.+?)(?:\n|$)/i);
      if (familyMatch) {
        return familyMatch[1].trim();
      }
    }
    
    // Party service extraction
    if (lowerQuery.includes('حفلات') || lowerQuery.includes('مناسبات') || lowerQuery.includes('احتفال') || lowerQuery.includes('حفل')) {
      const partyMatch = dataParagraph.match(/(?:خدمة الحفلات|حفلات):\s*(.+?)(?:\n|$)/i);
      if (partyMatch) {
        return partyMatch[1].trim();
      }
    }
    
    // Strips customization questions
    if (lowerQuery.includes('ستريب') || lowerQuery.includes('strips')) {
      if (lowerQuery.includes('حار') || lowerQuery.includes('عادي') || lowerQuery.includes('لازم') || lowerQuery.includes('كلها') || lowerQuery.includes('عدد')) {
        // Extract strips customization info
        const stripsLines = dataParagraph.split('\n').filter(line => 
          line.toLowerCase().includes('ستريب') || 
          (line.toLowerCase().includes('حار') && line.toLowerCase().includes('عادي'))
        );
        if (stripsLines.length > 0) {
          return stripsLines.join('\n').trim();
        }
      }
    }
    
    // Burger ingredients questions
    if (lowerQuery.includes('برجر') || lowerQuery.includes('burger')) {
      if (lowerQuery.includes('مكون') || lowerQuery.includes('شي فيه') || lowerQuery.includes('كلاسيك') || lowerQuery.includes('سبايسي') || lowerQuery.includes('سموكي') || lowerQuery.includes('تشيز')) {
        // Extract burger ingredients
        const burgerLines = dataParagraph.split('\n').filter(line => 
          line.toLowerCase().includes('برجر') ||
          line.toLowerCase().includes('كلاسيك') ||
          line.toLowerCase().includes('سبايسي') ||
          line.toLowerCase().includes('سموكي') ||
          line.toLowerCase().includes('تشيز')
        );
        if (burgerLines.length > 0) {
          return burgerLines.join('\n').trim();
        }
      }
    }
    
    // Meal customization and quantity questions
    if (lowerQuery.includes('وجبة') || lowerQuery.includes('ساندوتش') ||
        lowerQuery.includes('تورتيا') || lowerQuery.includes('رويال') || lowerQuery.includes('زنجر')) {
      return this.extractMealInfo(query, dataParagraph);
    }
    
    // General information - return summarized info instead of whole paragraph
    if (this.containsEntityName(query, dataParagraph)) {
      return this.summarizeParagraph(query, dataParagraph);
    }
    
    return null;
  }
  
  // Extract meal-specific information based on query
  extractMealInfo(query, dataParagraph) {
    const lowerQuery = query.toLowerCase();
    const lowerParagraph = dataParagraph.toLowerCase();
    
    // Extract the relevant meal type from query
    let mealType = null;
    if (lowerQuery.includes('ستريب') || lowerQuery.includes('strips')) {
      mealType = 'strips';
    } else if (lowerQuery.includes('ساندوتش') || lowerQuery.includes('sandwich')) {
      mealType = 'sandwich';
    } else if (lowerQuery.includes('برجر') || lowerQuery.includes('burger')) {
      mealType = 'burger';
    } else if (lowerQuery.includes('تورتيا') || lowerQuery.includes('tortilla')) {
      mealType = 'tortilla';
    } else if (lowerQuery.includes('رويال') || lowerQuery.includes('royal')) {
      mealType = 'royal';
    }
    
    // Extract quantities from query
    const quantityPattern = /(\d+)\s*(حار|عادي|hot|regular)/gi;
    const quantities = [];
    let match;
    while ((match = quantityPattern.exec(query)) !== null) {
      quantities.push({ count: match[1], type: match[2] });
    }
    
    // Build a contextual response
    let response = '';
    
    // If asking about customization options
    if (quantities.length > 0) {
      response = 'نعم، يمكنك تخصيص الوجبة حسب رغبتك! ';
      quantities.forEach(q => {
        const typeArabic = q.type.includes('حار') || q.type.includes('hot') ? 'حار' : 'عادي';
        response += `${q.count} قطع ${typeArabic}، `;
      });
      response = response.slice(0, -2) + '. ✨';
    } else if (mealType) {
      // Extract info about the specific meal type from paragraph
      const mealLines = dataParagraph.split('\n').filter(line => 
        line.toLowerCase().includes(mealType) || 
        line.toLowerCase().includes('وجبة')
      );
      
      if (mealLines.length > 0) {
        response = mealLines.slice(0, 3).join('\n').trim();
      } else {
        response = `نعم، متوفر ${mealType} ويمكنك تخصيص الوجبة حسب رغبتك! 😊`;
      }
    } else {
      response = 'نعم، يمكنك تخصيص الوجبة حسب رغبتك مع خيارات متعددة! 😊';
    }
    
    return response;
  }
  
  // Summarize paragraph based on query context
  summarizeParagraph(query, dataParagraph) {
    const lowerQuery = query.toLowerCase();
    const lines = dataParagraph.split('\n').filter(line => line.trim());
    
    // Extract keywords from query (longer words first for better matching)
    const queryKeywords = lowerQuery.split(/\s+/)
      .filter(w => w.length > 2)
      .sort((a, b) => b.length - a.length);
    
    // Score each line based on keyword matches with higher weight for longer matches
    const scoredLines = lines.map(line => {
      const lowerLine = line.toLowerCase();
      let score = 0;
      queryKeywords.forEach(keyword => {
        if (lowerLine.includes(keyword)) {
          // Give higher score for longer keyword matches
          score += keyword.length;
        }
      });
      return { line, score };
    });
    
    // Sort by score and take top relevant lines
    scoredLines.sort((a, b) => b.score - a.score);
    
    // Filter out lines with very low scores (less relevant)
    const maxScore = scoredLines[0]?.score || 0;
    const relevantLines = scoredLines
      .filter(item => item.score > 0 && item.score >= maxScore * 0.3)
      .slice(0, 3)
      .map(item => item.line);
    
    if (relevantLines.length > 0) {
      return relevantLines.join('\n');
    }
    
    // If no specific matches, return first 2-3 lines as summary
    return lines.slice(0, 3).join('\n');
  }

  // Handle compound questions (multiple questions in one)
  handleCompoundQuery(query, dataParagraph) {
    const lowerQuery = query.toLowerCase();
    const responses = [];
    
    // Check for delivery fees AND payment methods
    if (lowerQuery.includes('رسوم') && (lowerQuery.includes('دفع') || lowerQuery.includes('فيزا'))) {
      const fees = this.extractRelevantInfo('رسوم التوصيل', dataParagraph);
      const payment = this.extractRelevantInfo('طرق الدفع', dataParagraph);
      
      if (fees && payment) {
        return `رسوم التوصيل: ${fees}\n\nطرق الدفع: ${payment}`;
      }
    }
    
    // Check for working hours AND location
    if ((lowerQuery.includes('وقت') || lowerQuery.includes('متى')) && (lowerQuery.includes('مكان') || lowerQuery.includes('موقع'))) {
      const hours = this.extractRelevantInfo('أوقات العمل', dataParagraph);
      const location = this.extractRelevantInfo('العنوان', dataParagraph);
      
      if (hours && location) {
        return `أوقات العمل: ${hours}\n\nالعنوان: ${location}`;
      }
    }
    
    return null;
  }

  // Check if query contains entity name from data paragraph
  containsEntityName(query, dataParagraph) {
    const lowerQuery = query.toLowerCase();
    const lowerParagraph = dataParagraph.toLowerCase();
    
    // Extract restaurant/place name (usually at the beginning after "مطعم:")
    const nameMatch = dataParagraph.match(/^(?:مطعم|فندق|مدرسة|مستشفى):\s*(.+?)(?:\n|$)/i);
    if (nameMatch) {
      const entityName = nameMatch[1].trim().toLowerCase();
      // Check if query contains the entity name
      if (lowerQuery.includes(entityName)) {
        return true;
      }
      // Check if entity name contains query (for short queries)
      if (entityName.includes(lowerQuery) && lowerQuery.length > 2) {
        return true;
      }
      // Check for partial match (at least 3 characters)
      if (entityName.length > 3) {
        for (let i = 0; i <= entityName.length - 3; i++) {
          const substring = entityName.substring(i, i + 3);
          if (lowerQuery.includes(substring)) {
            return true;
          }
        }
      }
    }
    
    // Also check if any word in the paragraph matches words in the query
    const queryWords = lowerQuery.split(/\s+/).filter(w => w.length > 2);
    const paragraphWords = lowerParagraph.split(/\s+/).filter(w => w.length > 2);
    
    for (const queryWord of queryWords) {
      for (const paragraphWord of paragraphWords) {
        if (paragraphWord.includes(queryWord) || queryWord.includes(paragraphWord)) {
          return true;
        }
      }
    }
    
    return false;
  }

  // Generate intelligent response by analyzing and rephrasing information
  generateIntelligentResponse(query, dataParagraph) {
    const lowerQuery = query.toLowerCase();
    
    // Analyze what the user is asking about
    const analysis = this.analyzeQueryIntent(query, dataParagraph);
    
    // Generate a natural, conversational response based on the analysis
    return this.constructNaturalResponse(analysis, query);
  }

  // Analyze the user's intent and extract relevant information
  analyzeQueryIntent(query, dataParagraph) {
    const lowerQuery = query.toLowerCase();
    const lowerParagraph = dataParagraph.toLowerCase();
    
    // Determine what aspect of the restaurant the user is asking about
    const aspects = {
      menuTypes: ['بروستد', 'ستريب', 'برجر', 'زنجر', 'تورتيا', 'رويال', 'ساندوتش'],
      customization: ['حار', 'عادي', 'تخصيص', 'عدد', 'كم', 'مزج'],
      ingredients: ['مكون', 'شي فيه', 'بيحتوي', 'محتوى'],
      mealInclusions: ['معه', 'بيطلع', 'جانبي', 'إضافات'],
      pricing: ['سعر', 'بوكس', 'تكلفة', 'أرخص'],
      preparation: ['طريقة', 'كيف', 'حقن', 'طبخ'],
      general: ['مطعم', 'صنف', 'نوع', 'شي يقدم']
    };
    
    let detectedAspect = 'general';
    let detectedKeywords = [];
    
    for (const [aspect, keywords] of Object.entries(aspects)) {
      for (const keyword of keywords) {
        if (lowerQuery.includes(keyword)) {
          detectedAspect = aspect;
          detectedKeywords.push(keyword);
        }
      }
    }
    
    // Extract relevant information based on the detected aspect
    const relevantInfo = this.extractInfoByAspect(detectedAspect, dataParagraph, query);
    
    return {
      aspect: detectedAspect,
      keywords: detectedKeywords,
      relevantInfo: relevantInfo,
      originalQuery: query
    };
  }

  // Extract information based on the detected aspect
  extractInfoByAspect(aspect, dataParagraph, query) {
    const lines = dataParagraph.split('\n').filter(line => line.trim());
    const lowerQuery = query.toLowerCase();
    
    switch(aspect) {
      case 'menuTypes':
        return this.extractMenuTypeInfo(lines, lowerQuery);
      case 'customization':
        return this.extractCustomizationInfo(lines, lowerQuery);
      case 'ingredients':
        return this.extractIngredientsInfo(lines, lowerQuery);
      case 'mealInclusions':
        return this.extractMealInclusionsInfo(lines, lowerQuery);
      case 'pricing':
        return this.extractPricingInfo(lines, lowerQuery);
      case 'preparation':
        return this.extractPreparationInfo(lines, lowerQuery);
      default:
        return this.extractGeneralInfo(lines, lowerQuery);
    }
  }

  // Extract menu type information
  extractMenuTypeInfo(lines, lowerQuery) {
    const menuLines = lines.filter(line => 
      line.toLowerCase().includes('بروستد') ||
      line.toLowerCase().includes('ستريب') ||
      line.toLowerCase().includes('برجر') ||
      line.toLowerCase().includes('زنجر') ||
      line.toLowerCase().includes('تورتيا') ||
      line.toLowerCase().includes('رويال')
    );
    
    if (menuLines.length > 0) {
      return menuLines.join('\n');
    }
    return lines.slice(0, 3).join('\n');
  }

  // Extract customization information
  extractCustomizationInfo(lines, lowerQuery) {
    const customizationLines = lines.filter(line => 
      line.toLowerCase().includes('حار') ||
      line.toLowerCase().includes('عادي') ||
      line.toLowerCase().includes('تخصيص') ||
      line.toLowerCase().includes('عدد')
    );
    
    if (customizationLines.length > 0) {
      return customizationLines.join('\n');
    }
    return null;
  }

  // Extract ingredients information
  extractIngredientsInfo(lines, lowerQuery) {
    const ingredientLines = lines.filter(line => 
      line.includes('(') || // Lines with ingredients in parentheses
      line.toLowerCase().includes('مكون') ||
      line.toLowerCase().includes('كلاسيك') ||
      line.toLowerCase().includes('سبايسي') ||
      line.toLowerCase().includes('سموكي') ||
      line.toLowerCase().includes('تشيز')
    );
    
    if (ingredientLines.length > 0) {
      return ingredientLines.join('\n');
    }
    return null;
  }

  // Extract meal inclusions information
  extractMealInclusionsInfo(lines, lowerQuery) {
    const inclusionLines = lines.filter(line => 
      line.toLowerCase().includes('مع كل وجبة') ||
      line.toLowerCase().includes('بيطلع') ||
      line.toLowerCase().includes('ماتركس') ||
      line.toLowerCase().includes('كولسلو') ||
      line.toLowerCase().includes('مثومة')
    );
    
    if (inclusionLines.length > 0) {
      return inclusionLines.join('\n');
    }
    return null;
  }

  // Extract pricing information
  extractPricingInfo(lines, lowerQuery) {
    const pricingLines = lines.filter(line => 
      line.toLowerCase().includes('بوكس') ||
      line.toLowerCase().includes('سعر') ||
      line.toLowerCase().includes('4 قطع') ||
      line.toLowerCase().includes('12') ||
      line.toLowerCase().includes('16')
    );
    
    if (pricingLines.length > 0) {
      return pricingLines.join('\n');
    }
    return null;
  }

  // Extract preparation information
  extractPreparationInfo(lines, lowerQuery) {
    const prepLines = lines.filter(line => 
      line.toLowerCase().includes('حقن') ||
      line.toLowerCase().includes('طبخ') ||
      line.toLowerCase().includes('فريش') ||
      line.toLowerCase().includes('على الطلب')
    );
    
    if (prepLines.length > 0) {
      return prepLines.join('\n');
    }
    return null;
  }

  // Extract general information
  extractGeneralInfo(lines, lowerQuery) {
    return lines.slice(0, 4).join('\n');
  }

  // Construct a natural, conversational response
  constructNaturalResponse(analysis, query) {
    const { aspect, relevantInfo, originalQuery } = analysis;
    
    if (!relevantInfo) {
      return 'عذراً، لم أجد معلومات محددة عن هذا السؤال. هل يمكنك توضيح المزيد؟ 🤔';
    }
    
    // Generate different response styles based on the aspect
    switch(aspect) {
      case 'menuTypes':
        return this.generateMenuResponse(relevantInfo, query);
      case 'customization':
        return this.generateCustomizationResponse(relevantInfo, query);
      case 'ingredients':
        return this.generateIngredientsResponse(relevantInfo, query);
      case 'mealInclusions':
        return this.generateMealInclusionsResponse(relevantInfo, query);
      case 'pricing':
        return this.generatePricingResponse(relevantInfo, query);
      case 'preparation':
        return this.generatePreparationResponse(relevantInfo, query);
      default:
        return this.generateGeneralResponse(relevantInfo, query);
    }
  }

  // Generate menu-related response
  generateMenuResponse(info, query) {
    const lowerQuery = query.toLowerCase();
    
    // Extract the main menu categories
    const menuCategories = info.match(/(?:بروستد|ستريب|برجر|زنجر|تورتيا|رويال)/gi);
    if (menuCategories) {
      const uniqueCategories = [...new Set(menuCategories)];
      return `مطعم بروسكن تشكن يقدم عدة أنواع رئيسية: ${uniqueCategories.join('، ')}. كل صنف له خيارات متعددة! 😊`;
    }
    
    return this.summarizeText(info, 2);
  }

  // Generate customization response
  generateCustomizationResponse(info, query) {
    const lowerQuery = query.toLowerCase();
    
    // Check if asking about strips customization
    if (lowerQuery.includes('ستريب') || lowerQuery.includes('strips')) {
      if (lowerQuery.includes('حار') && lowerQuery.includes('عادي')) {
        return `نعم! بالنسبة للستريبس، يمكنك تخصيص الطلب بالضبط حسب رغبتك. يمكنك طلب أي عدد من القطع الحارة أو العادية، مثلاً 3 حار و1 عادي، أو 6 عادي و1 حار. هذا لأن الستريبس يُقدم قطعة قطعة، لذا يمكنك المزج بين الحار والعادي بحرية! ✨`;
      }
      return `الستريبس متوفر بنوعين: حار وعادي. يمكنك تحديد العدد الذي تريده من كل نوع، حيث يُقدم كل قطعة بشكل منفصل، مما يسمح لك بالمزج بين الحار والعادي حسب رغبتك! 😊`;
    }
    
    // Check if asking about broasted customization
    if (lowerQuery.includes('بروستد')) {
      return `البروستد يأتي في boxes من 4 قطع. كل box إما حار أو عادي، ولا يمكن المزج داخل نفس الbox. لكن يمكنك طلب multiple boxes بدرجات حرارة مختلفة! 🍗`;
    }
    
    return this.summarizeText(info, 2);
  }

  // Generate ingredients response
  generateIngredientsResponse(info, query) {
    const lowerQuery = query.toLowerCase();
    
    // Extract specific sandwich type
    if (lowerQuery.includes('كلاسيك')) {
      return `ساندويش الكلاسيك يحتوي على: صدر جاج مقلي، مايونيز، خس، جبنة شيدر، وجبنة موزاريلا. 🍔`;
    }
    if (lowerQuery.includes('سبايسي')) {
      return `ساندويش السبايسي يحتوي على نفس مكونات الكلاسيك لكن مع جاج حار وإضافة هاليبينو للحصول على نكهة أكثر قوة! 🌶️`;
    }
    if (lowerQuery.includes('سموكي')) {
      return `ساندويش السموكي يحتوي على مكونات الكلاسيك بدون مايونيز، مع إضافة صوص باربيكيو وصوص مدخن (صوص بروسكن) لنكهة مميزة! 🍖`;
    }
    if (lowerQuery.includes('تشيز')) {
      return `ساندويش التشيز يحتوي على مكونات الكلاسيك مع إضافة تيركي وجبنة سائلة بدلاً من الموزاريلا لمحبي الجبنة! 🧀`;
    }
    if (lowerQuery.includes('زنجر') || lowerQuery.includes('رويال')) {
      return `ساندويش الزنجر (الرويال) يحتوي على: صدر جاج مقلي، مايونيز، خس، جبنة شيدر، وتيركي. النسخة الحارة تأتي مع جاج حار وهاليبينو. الخبز ليس فرنسي بل نوع خاص يسمى "رويال"! 🥖`;
    }
    if (lowerQuery.includes('تورتيا')) {
      return `ساندويش التورتيا يحتوي على: صدر جاج مقلي، مايونيز، خس، بطاطا، وجبنة شيدر. متوفر بنسخة حارة وعادية! 🌯`;
    }
    
    return this.summarizeText(info, 2);
  }

  // Generate meal inclusions response
  generateMealInclusionsResponse(info, query) {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('بروستد') || lowerQuery.includes('4 قطع')) {
      return `مع كل وجبة فردية، تحصل على: علبة كولسلو، علبة ثوم، علبة ثوم حار، وعلبة صوص بروسكن. أما وجبات الزنجر والبرجر، فتأتي مع ماتركس أيضاً! 🥗`;
    }
    
    return this.summarizeText(info, 2);
  }

  // Generate pricing response
  generatePricingResponse(info, query) {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('بروستد') || lowerQuery.includes('4 قطع')) {
      return `البروستد يُباع في boxes من 4 قطع. إذا طلب الزبون 12 أو 16 قطعة، سيحصل عليها على شكل multiple boxes من 4 قطع. يجب أن نوفر على الزبون ونعطيه السعر الأقل إذا طلب أكثر من box! 💰`;
    }
    
    return this.summarizeText(info, 2);
  }

  // Generate preparation response
  generatePreparationResponse(info, query) {
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('حار') && lowerQuery.includes('بروستد')) {
      return `مهم جداً: الحار في البروستد ليس مجرد طبقة خارجية، بل الجاج نفسه محقون بالتوابل لضمان النكهة في كل قطعة! 🔥`;
    }
    
    if (lowerQuery.includes('فريش') || lowerQuery.includes('طازج')) {
      return `كل الجاج في بروسكن تشكن طازج ويُحضر عند الطلب مباشرة، لضمان أفضل جودة ونكهة! ✨`;
    }
    
    return this.summarizeText(info, 2);
  }

  // Generate general response
  generateGeneralResponse(info, query) {
    return this.summarizeText(info, 3);
  }

  // Summarize text to be more concise
  summarizeText(text, maxSentences = 2) {
    const sentences = text.split(/[.\n]/).filter(s => s.trim());
    if (sentences.length <= maxSentences) {
      return text.trim();
    }
    return sentences.slice(0, maxSentences).join('. ') + '.';
  }

  // Analyze query
  analyze(query, conversationContext = []) {
    const keywords = this.extractKeywords(query);
    const intent = this.detectIntent(query);
    const category = this.detectCategory(query);
    const isGreeting = this.isGreeting(query);
    
    // Check if query is too short or unclear
    const isUnclear = query.trim().length < 3 || keywords.length === 0;
    
    return {
      keywords,
      intent,
      category,
      isGreeting,
      isUnclear,
      query,
      conversationContext
    };
  }
}

module.exports = QueryAnalyzer;
