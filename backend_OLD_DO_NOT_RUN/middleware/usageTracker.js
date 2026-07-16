const { User } = require('../models');

const planLimits = {
  free: {
    horoscopeDailyLimit: 1,
    coffeeCredits: 0,
    questionCredits: 0
  },
  starter: {
    horoscopeDailyLimit: 1,
    coffeeCredits: 10,
    questionCredits: 5
  },
  premium: {
    horoscopeDailyLimit: 1,
    coffeeCredits: 30,
    questionCredits: 20
  },
  vip: {
    horoscopeDailyLimit: 999,
    coffeeCredits: 999,
    questionCredits: 999
  }
};

function usageTracker(feature) {
  return async function middleware(req, res, next) {
    try {
      const userId = req.headers['x-user-id'] || req.body?.userId || req.query?.userId || 'anonymous';
      const language = req.headers['x-language'] || req.body?.language || 'en';
      const currency = req.headers['x-currency'] || req.body?.currency || 'USD';

      let user = await User.findByPk(userId);
      if (!user) {
        user = await User.create({
          id: userId,
          plan: 'free',
          language,
          currency
        });
      }

      const planKey = user.plan || 'free';
      const limits = planLimits[planKey] || planLimits.free;
      const today = new Date().toISOString().slice(0, 10);

      if (feature === 'horoscope') {
        if (user.horoscopeUsageDay !== today) {
          user.horoscopeUsageDay = today;
          user.horoscopeUsageCount = 0;
        }

        if (user.horoscopeUsageCount >= limits.horoscopeDailyLimit) {
          return res.status(429).json({ error: 'Daily horoscope limit reached for your plan.' });
        }

        user.horoscopeUsageCount += 1;
      }

      if (feature === 'coffee') {
        if (limits.coffeeCredits <= 0) {
          return res.status(402).json({ error: 'Coffee fortune is not available on your current plan.' });
        }
        if (user.coffeeCredits <= 0 && planKey !== 'vip') {
          return res.status(402).json({ error: 'You have no remaining coffee fortune credits.' });
        }
        if (planKey !== 'vip') {
          user.coffeeCredits -= 1;
        }
      }

      if (feature === 'question') {
        if (limits.questionCredits <= 0) {
          return res.status(402).json({ error: 'Question answers are not available on your current plan.' });
        }
        if (user.questionCredits <= 0 && planKey !== 'vip') {
          return res.status(402).json({ error: 'You have no remaining question credits.' });
        }
        if (planKey !== 'vip') {
          user.questionCredits -= 1;
        }
      }

      await user.save();
      req.user = user;
      req.usageContext = {
        plan: user.plan,
        limits,
        remainingCoffee: planKey === 'vip' ? 'unlimited' : user.coffeeCredits,
        remainingQuestions: planKey === 'vip' ? 'unlimited' : user.questionCredits
      };
      return next();
    } catch (error) {
      console.error('Usage tracking error:', error);
      return res.status(500).json({ error: 'Unable to verify usage rights.' });
    }
  };
}

module.exports = usageTracker;
