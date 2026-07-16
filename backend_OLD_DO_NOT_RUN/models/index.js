const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  username: {
    type: DataTypes.STRING,
    allowNull: true
  },
  plan: {
    type: DataTypes.ENUM('free', 'starter', 'premium', 'vip'),
    defaultValue: 'free'
  },
  language: {
    type: DataTypes.STRING,
    defaultValue: 'en'
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: 'USD'
  },
  countryCode: {
    type: DataTypes.STRING(2),
    allowNull: true
  },
  coffeeCredits: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  questionCredits: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  horoscopeUsageCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  horoscopeUsageDay: {
    type: DataTypes.STRING,
    defaultValue: ''
  }
}, {
  tableName: 'users',
  timestamps: true
});

const Subscription = sequelize.define('Subscription', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  plan: {
    type: DataTypes.ENUM('free', 'starter', 'premium', 'vip'),
    defaultValue: 'free'
  },
  status: {
    type: DataTypes.ENUM('active', 'cancelled', 'trialing'),
    defaultValue: 'active'
  },
  provider: {
    type: DataTypes.STRING,
    defaultValue: 'manual'
  },
  startedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  endsAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'subscriptions',
  timestamps: true
});

const Horoscope = sequelize.define('Horoscope', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  sign: {
    type: DataTypes.STRING,
    allowNull: false
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  date: {
    type: DataTypes.STRING,
    allowNull: false
  },
  language: {
    type: DataTypes.STRING,
    defaultValue: 'en'
  }
}, {
  tableName: 'horoscopes',
  timestamps: true
});

const Question = sequelize.define('Question', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  sign: {
    type: DataTypes.STRING,
    allowNull: false
  },
  question: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  response: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  language: {
    type: DataTypes.STRING,
    defaultValue: 'en'
  }
}, {
  tableName: 'questions',
  timestamps: true
});

const FortuneRequest = sequelize.define('FortuneRequest', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  imagePath: {
    type: DataTypes.STRING,
    allowNull: false
  },
  analysis: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  fortune: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('completed', 'failed'),
    defaultValue: 'completed'
  },
  language: {
    type: DataTypes.STRING,
    defaultValue: 'en'
  }
}, {
  tableName: 'fortune_requests',
  timestamps: true
});

User.hasMany(Subscription, { foreignKey: 'userId' });
Subscription.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  sequelize,
  User,
  Subscription,
  Horoscope,
  Question,
  FortuneRequest
};
