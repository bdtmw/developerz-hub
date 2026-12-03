/** Confirmed per-slug facts that replace [ADD …] placeholders in hiring-copy.ts.
 *  Keys must match the label string passed to mark() exactly. */
export const hiringFacts: Record<string, Record<string, string>> = {
  web: {
    'TARGET AUDIENCE':
      'small businesses, startups and marketing teams building or improving websites and web applications',
    'COUNTRIES AND B2B OR B2C':
      'global — UK, USA, Australia, UAE and other English-speaking markets · B2B and B2C',

    'STARTING RATE': '$20/hr',
    'START TIME': 'within 48 hours of scope agreement',
    'TRIAL POLICY':
      'paid trial available; scope, payment and acceptance criteria agreed beforehand',
    'AVAILABLE ENGAGEMENT TYPES':
      'hourly, part-time monthly, dedicated monthly and fixed-price',
    'HOURLY, PART-TIME AND DEDICATED AVAILABILITY':
      'hourly from $20/hr, part-time from $800/mo, dedicated from $1,500/mo',
    'HOURLY RATE': '$20/hr',

    'VETTING PROCESS': 'technical assessment and portfolio review by our in-house team',
    'VETTING PROCESS AND ASSESSMENT OWNER':
      'technical assessment and portfolio review by our in-house team',
    'MATCHING METHOD':
      'in-house review matched against your brief and the developer\'s project history',

    'REQUIREMENTS REVIEW TIMEFRAME': 'within 24 hours',
    'MATCHING TIMEFRAME': 'within 48 hours',
    'INTERVIEW OR TRIAL TIMEFRAME': 'within 72 hours of requirements sign-off',
    'CONFIRMED START TIME': 'within 48 hours of scope agreement',

    'STAGING, GIT AND RELEASE WORKFLOW':
      'GitHub version control, staging environment and agreed deployment process',
    'REPORTING SCHEDULE': 'weekly written progress updates and milestone check-ins',
    'COMMUNICATION TOOLS, REPORTING AND TIME-ZONE OVERLAP':
      'Slack or email, weekly written updates, overlap arranged around your timezone',
    'MAINTENANCE AND SECURITY RESPONSIBILITIES':
      'ongoing maintenance available; scope and responsibility agreed separately',

    'REPLACEMENT OR REFUND POLICY':
      'replacement or refund available — confirm terms before work begins',
    'CODE OWNERSHIP TERMS':
      'full code ownership transferred on completion — confirm in the proposal',
    'NDA POLICY': 'NDA available on request — share before providing confidential materials',

    'HOURLY RATE OR STARTING PRICE': 'from $20/hr',
    'HOURLY INCLUSIONS': 'developer time and progress updates',
    'HOURLY MINIMUM TERM': 'no minimum; billed per agreed hours',

    'PART-TIME MONTHLY RATE OR STARTING PRICE': 'from $800/mo',
    'PART-TIME MONTHLY INCLUSIONS':
      'dedicated part-time hours, weekly progress report and milestone reviews',
    'PART-TIME MONTHLY MINIMUM TERM': '1 month',

    'FULL-TIME DEDICATED MONTHLY RATE OR STARTING PRICE': 'from $1,500/mo',
    'FULL-TIME DEDICATED MONTHLY INCLUSIONS':
      'dedicated full-time developer, weekly progress reports and milestone reviews',
    'FULL-TIME DEDICATED MONTHLY MINIMUM TERM': '1 month',

    'FIXED-PRICE RATE OR STARTING PRICE': 'from $999 per project',
    'FIXED-PRICE INCLUSIONS': 'agreed scope, defined deliverables and acceptance criteria',
    'FIXED-PRICE MINIMUM TERM': 'single project; no ongoing commitment required',

    'CONFIRMED PRICING': 'from $20/hr · from $800/mo part-time · from $999 fixed-price',
    'DISSATISFACTION POLICY':
      'replacement or refund available — confirm terms before work begins',
    'MINIMUM TERM': 'none for hourly; 1 month for monthly plans',
  },
};
