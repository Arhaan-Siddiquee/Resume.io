const ignore = new Set(
  'about above across after also and are based been being build building can candidate company could day designations develop developer developing development engineer engineering ensure excellent experienced experience for from good has have help highly ideal including into its job join knowledge looking must need new our people position preferred proven qualifications required requirements responsibilities responsible role seeking should skills software strong team teams technical technologies technology that the their this through using use want what when where which who will with work working world would year years you your able ability more than such other them these they all one two some plus part full time least please apply opportunity'.split(
    ' ',
  ),
)

function tokens(text) {
  return (
    text
      .toLowerCase()
      .match(/\.?[\p{L}][\p{L}\d]*(?:[.-][\p{L}\d]+)*(?:\+\+|#)?/gu) || []
  )
}

export function review(text, job) {
  const words = tokens(text)
  const vocabulary = new Set(words)
  const counts = new Map()
  for (const term of tokens(job)) {
    if ((term.length > 1 || ['c', 'r'].includes(term)) && !ignore.has(term))
      counts.set(term, (counts.get(term) || 0) + 1)
  }
  const terms = [...counts.keys()]
    .sort((a, b) => counts.get(b) - counts.get(a))
    .slice(0, 30)
  const found = terms.filter((t) => vocabulary.has(t))
  const missing = terms.filter((t) => !vocabulary.has(t))
  const checks = [
    [
      'Contact email',
      /\b[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(text),
      'Include a working email near your name.',
    ],
    [
      'Experience or projects',
      /^\s*(?:(?:work|professional|relevant|selected|research|major|personal|industry)\s+)?(?:employment|experience|projects?|work history)\b/im.test(
        text,
      ),
      'Use an Experience or Projects heading and list what you did.',
    ],
    [
      'Education or training',
      /^\s*(?:education|academic background|qualifications|certifications|training)\b/im.test(
        text,
      ),
      'Label your degree, relevant training or certifications in a separate section.',
    ],
    [
      'Skills section',
      /^\s*(?:(?:technical|core|key)\s+)?(?:skills|technologies|competencies)\b/im.test(
        text,
      ),
      'Group relevant tools and skills under a clear heading.',
    ],
    [
      'Measurable impact',
      /\b\d+(?:[.,]\d+)*\s*(?:%|x\b|ms\b|million|thousand|billion|users|customers|hours|minutes|clients|days|seconds|requests|people|teams)/i.test(
        text,
      ),
      'Back up a result with an accurate number, such as time saved or customers served.',
    ],
    [
      'Action verbs',
      /\b(built|created|led|improved|reduced|implemented|designed|developed|managed|increased|delivered|launched|published|automated|trained|analysed|analyzed|coordinated|produced|organised|organized|taught|mentored|wrote|shipped)\b/i.test(
        text,
      ),
      'Describe your contribution with specific verbs such as “built”, “led” or “reduced”.',
    ],
  ]
  return { found, missing, checks, words: words.length }
}
