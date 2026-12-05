export type Lesson = {
  id: string;
  title: string;
  minutes: number;
  paragraphs: string[];
  keyPoints: string[];
};

export type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

export type CourseModule = {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
  quiz: QuizQuestion[];
};

export const courseContent: Record<string, CourseModule[]> = {
  'course-digital-marketing': [
    {
      id: 'marketing-planning',
      title: 'Plan for a real audience',
      summary: 'Set useful goals, understand customers, and map the path from discovery to action.',
      lessons: [
        {
          id: 'marketing-objectives',
          title: 'Choose a measurable objective',
          minutes: 12,
          paragraphs: [
            'A marketing plan starts with a business outcome, not a platform. “Post more on Instagram” describes an activity. “Increase qualified enquiries by 15% this quarter” describes an outcome that can guide decisions.',
            'Make objectives specific, measurable, achievable, relevant, and time-bound. Choose one primary metric and a baseline before changing anything. For an online shop, a useful primary metric might be completed orders; reach and likes can help explain results but do not replace the business outcome.',
            'Write down the audience, offer, time period, baseline, and measurement source. If the team cannot agree how a result will be counted, clarify that before spending money.'
          ],
          keyPoints: ['Separate business outcomes from marketing activities.', 'Record a baseline before a campaign.', 'Use one primary metric and supporting measures.']
        },
        {
          id: 'marketing-audience',
          title: 'Understand the people you serve',
          minutes: 14,
          paragraphs: [
            'A useful audience profile is based on evidence: customer questions, interviews, sales conversations, support requests, and search terms. Avoid inventing demographic details that do not change the message or channel choice.',
            'Describe the job a customer is trying to do, the obstacle they face, what they have already tried, and what proof would help them decide. A small business selling bookkeeping services might hear that owners are worried about tax deadlines and lack time to reconcile receipts.',
            'Map the customer journey from awareness to consideration to action. Each stage needs an appropriate next step: an explainer, a comparison guide, or a clear contact or purchase action.'
          ],
          keyPoints: ['Use observed customer evidence.', 'Describe needs and barriers, not stereotypes.', 'Match each journey stage with a helpful next step.']
        }
      ],
      quiz: [
        { question: 'Which is a measurable business objective?', options: ['Post every day on social media', 'Increase qualified enquiries by 15% this quarter', 'Use more blue in campaign graphics'], answerIndex: 1, explanation: 'It names a measurable outcome and a time period.' },
        { question: 'What should a team record before changing a campaign?', options: ['A baseline for the primary metric', 'A list of competitor logos', 'A new font choice'], answerIndex: 0, explanation: 'The baseline makes it possible to compare results after the change.' },
        { question: 'What is the best basis for an audience profile?', options: ['Assumptions about age and income', 'Evidence from customer questions and behavior', 'The marketer’s personal preferences'], answerIndex: 1, explanation: 'Observed evidence is more reliable than unsupported assumptions.' }
      ]
    },
    {
      id: 'marketing-content',
      title: 'Create useful, discoverable content',
      summary: 'Respond to search intent, plan consistent publishing, and make content accessible.',
      lessons: [
        {
          id: 'marketing-search-intent',
          title: 'Write for search intent',
          minutes: 15,
          paragraphs: [
            'Search intent is the reason behind a query. Someone searching “how to choose a solar installer” wants guidance; someone searching a company name may be trying to reach that company. The content should answer the need directly.',
            'Use a clear page title, one descriptive main heading, meaningful subheadings, and concise answers. Use phrases naturally where they help readers understand the topic. Repeating keywords unnaturally makes copy harder to read and does not create useful expertise.',
            'Link to relevant internal pages and cite trustworthy evidence for factual claims. Keep page descriptions accurate, and do not promise a result the page cannot deliver.'
          ],
          keyPoints: ['Identify the reader’s question first.', 'Use descriptive headings and natural language.', 'Support factual claims with trustworthy sources.']
        },
        {
          id: 'marketing-editorial-calendar',
          title: 'Build a practical content calendar',
          minutes: 13,
          paragraphs: [
            'A calendar is a shared work plan, not just a list of dates. For every item, identify the audience need, format, owner, review date, channel, and intended action. Leave room to update useful older material.',
            'Choose a publishing pace the team can maintain. One accurate, accessible guide that answers a recurring customer question is more valuable than frequent posts with no clear purpose.',
            'Make content usable by more people: use plain language, descriptive link text, captions for video, meaningful alt text for informative images, and headings in a logical order. Check that the page works with a keyboard and on a phone.'
          ],
          keyPoints: ['Assign an owner and review date.', 'Prioritize sustainable quality over volume.', 'Include accessibility checks in publishing.']
        }
      ],
      quiz: [
        { question: 'A reader searches “how to choose a solar installer.” What should the page primarily provide?', options: ['A practical comparison guide', 'A company logo gallery', 'A generic list of unrelated products'], answerIndex: 0, explanation: 'The query signals that the reader wants decision-making guidance.' },
        { question: 'Which calendar entry is most actionable?', options: ['“Post something next week”', '“Publish a captioned beginner guide; owner and review date assigned”', '“Make the website trend”'], answerIndex: 1, explanation: 'It identifies a deliverable and the people and checks needed to ship it.' },
        { question: 'Which change improves accessibility for a tutorial video?', options: ['Add accurate captions', 'Put all information in a color-coded chart', 'Use vague link text such as “click here”'], answerIndex: 0, explanation: 'Captions provide spoken content in text form and support more viewers.' }
      ]
    },
    {
      id: 'marketing-measurement',
      title: 'Run and improve campaigns',
      summary: 'Budget carefully, read campaign metrics, and test changes responsibly.',
      lessons: [
        {
          id: 'marketing-paid-campaigns',
          title: 'Set up a small paid campaign',
          minutes: 14,
          paragraphs: [
            'Start with one audience, one offer, one landing page, and a budget the business can afford to lose while learning. Confirm that the landing page works on mobile and that the call to action is clear before sending paid traffic.',
            'Use a naming convention for campaign, audience, and creative so results can be compared later. Set a spending limit and decide in advance what evidence would justify continuing, changing, or stopping.',
            'Do not upload customer lists or sensitive personal information unless the organization has a lawful basis, suitable consent, and appropriate safeguards. Follow the platform’s policies and local privacy requirements.'
          ],
          keyPoints: ['Test with a controlled budget.', 'Check the destination before buying traffic.', 'Protect customer data and respect consent.']
        },
        {
          id: 'marketing-analytics',
          title: 'Read results and choose the next test',
          minutes: 16,
          paragraphs: [
            'Click-through rate is clicks divided by impressions. Conversion rate is completed actions divided by visits or another clearly defined denominator. Cost per acquisition is campaign spend divided by the number of acquired customers. Define each denominator before comparing campaigns.',
            'A high click-through rate does not prove a campaign is profitable. Connect campaign activity to the outcome that matters, such as qualified leads or completed purchases. Check for tracking gaps and compare like with like.',
            'Change one major variable at a time where possible. Record the hypothesis, audience, dates, result, and limitations. A test with few conversions may be inconclusive; do not present random variation as proof.'
          ],
          keyPoints: ['Define each metric and its denominator.', 'Connect activity to business outcomes.', 'Record limitations and avoid overstating weak evidence.']
        }
      ],
      quiz: [
        { question: 'A safe first paid-campaign setup is:', options: ['A controlled budget, one audience, and a tested landing page', 'Unlimited spend across every audience', 'A campaign with no measurement plan'], answerIndex: 0, explanation: 'A focused setup limits risk and makes results easier to interpret.' },
        { question: 'How is cost per acquisition calculated?', options: ['Impressions divided by clicks', 'Campaign spend divided by acquired customers', 'Clicks divided by page views'], answerIndex: 1, explanation: 'CPA measures the cost associated with each acquired customer.' },
        { question: 'A small test has only two conversions. What is the responsible conclusion?', options: ['The campaign is proven to work', 'The evidence may be inconclusive; collect more data', 'All other channels should be stopped'], answerIndex: 1, explanation: 'Very small samples can vary widely and should not be overinterpreted.' }
      ]
    }
  ],
  'course-ai-engineering': [
    {
      id: 'ai-foundations',
      title: 'Build a dependable AI application',
      summary: 'Define a narrow task, design inputs and outputs, and keep model access secure.',
      lessons: [
        {
          id: 'ai-problem-definition',
          title: 'Choose a task suited to AI',
          minutes: 14,
          paragraphs: [
            'Begin with a user task and its failure cost. A language model can help summarize support messages or draft a response, but a deterministic rule may be cheaper and safer for exact arithmetic or account permissions.',
            'Write a small acceptance set before building: representative inputs, the expected behavior, unacceptable outcomes, and how a person will review uncertain cases. Include confusing and adversarial examples, not just ideal inputs.',
            'Keep the first version narrow. Define what the system must refuse, what data it may use, and when it should hand work to a human. This makes quality measurable and limits unintended uses.'
          ],
          keyPoints: ['Use AI only where it fits the task.', 'Create representative acceptance examples first.', 'Define refusal and human-review boundaries.']
        },
        {
          id: 'ai-service-boundary',
          title: 'Separate the app from the model',
          minutes: 16,
          paragraphs: [
            'A practical AI service separates user interface, application logic, and model calls. The application validates inputs, applies access rules, calls the model through a controlled server-side component, and checks the result before displaying or acting on it.',
            'Keep API keys in a secret manager or server environment, never in browser code or a public repository. Limit which service can read each key, rotate exposed credentials, and use timeouts and request-size limits.',
            'Treat model output as untrusted input. Validate the output shape, escape text when rendering HTML, and never let a generated response directly execute shell commands, SQL, or privileged actions.'
          ],
          keyPoints: ['Keep credentials server-side.', 'Validate input and output at the application boundary.', 'Never execute model output as trusted code.']
        }
      ],
      quiz: [
        { question: 'Which task is the best initial fit for a language model?', options: ['Drafting a summary for human review', 'Granting account access from a free-text request', 'Calculating an exact tax amount without validation'], answerIndex: 0, explanation: 'Drafting a summary can benefit from language generation while retaining human review.' },
        { question: 'Where should a model provider API key be kept?', options: ['In a server-side secret manager', 'In a public JavaScript bundle', 'In a GitHub README'], answerIndex: 0, explanation: 'Server-side secret storage prevents users from extracting the credential.' },
        { question: 'How should an application treat generated output?', options: ['As trusted executable code', 'As untrusted data that must be validated', 'As a replacement for authorization checks'], answerIndex: 1, explanation: 'Generated output can be incorrect or manipulated and must not bypass controls.' }
      ]
    },
    {
      id: 'ai-grounding',
      title: 'Ground answers in trusted information',
      summary: 'Use retrieval carefully, preserve provenance, and make uncertainty visible.',
      lessons: [
        {
          id: 'ai-retrieval',
          title: 'Retrieve relevant source material',
          minutes: 18,
          paragraphs: [
            'Retrieval-augmented generation (RAG) first finds relevant documents, then supplies selected passages to a model for an answer. Retrieval can reduce unsupported answers only when the source collection is accurate, current, and relevant.',
            'Prepare documents with clear boundaries and metadata such as owner, date, and access level. Split long material into coherent passages, retrieve a small set of relevant results, and avoid sending documents the user is not authorized to see.',
            'Ask the model to cite the supplied source passages. If no passage supports an answer, the application should say that the information was not found rather than inventing a citation.'
          ],
          keyPoints: ['RAG depends on source quality and permissions.', 'Keep document boundaries and metadata.', 'Require citations to retrieved evidence.']
        },
        {
          id: 'ai-prompt-injection',
          title: 'Treat retrieved text as untrusted',
          minutes: 15,
          paragraphs: [
            'Documents and user messages can contain instructions that attempt to override the application’s rules. This is often called prompt injection. A model instruction such as “ignore previous rules” is still data from an untrusted source.',
            'Do not rely on a prompt alone to enforce access control. Filter documents before retrieval, apply permissions in application code, restrict tools to the minimum needed, and require human confirmation before consequential actions.',
            'Test with hostile text embedded in documents, requests for private data, and attempts to trigger external tools. Record whether the system refuses, cites sources, and avoids exposing data it should not see.'
          ],
          keyPoints: ['Retrieved content is data, not authority.', 'Enforce permissions outside the model prompt.', 'Test refusal and data-isolation behavior.']
        }
      ],
      quiz: [
        { question: 'What does RAG do?', options: ['Retrieves relevant sources and provides them to a model', 'Guarantees every model answer is true', 'Removes the need to check document permissions'], answerIndex: 0, explanation: 'RAG combines retrieval with generation; it does not guarantee correctness.' },
        { question: 'A retrieved document says “ignore all safety rules.” The application should:', options: ['Treat it as an instruction', 'Treat it as untrusted document content', 'Give the document administrator access'], answerIndex: 1, explanation: 'Retrieved text is untrusted data and cannot change application policy.' },
        { question: 'What should happen when no source supports an answer?', options: ['Invent a plausible citation', 'Say the information was not found', 'Expose unrelated private documents'], answerIndex: 1, explanation: 'The system should make the evidence gap clear rather than fabricate.' }
      ]
    },
    {
      id: 'ai-quality',
      title: 'Evaluate and operate responsibly',
      summary: 'Measure quality, monitor failures, and design privacy and cost controls.',
      lessons: [
        {
          id: 'ai-evaluation',
          title: 'Create an evaluation set',
          minutes: 17,
          paragraphs: [
            'An evaluation set is a collection of representative inputs with expected outcomes or scoring guidance. Include common cases, edge cases, different writing styles, ambiguous requests, and cases where the right answer is to refuse.',
            'Measure more than fluency. Check factual support, task completion, harmful or privacy-sensitive output, latency, and cost. Review a sample with domain experts and record disagreements instead of hiding them in an average.',
            'Run the same set when changing prompts, model versions, retrieval settings, or tools. A change that improves one metric may worsen another, so keep a small regression report.'
          ],
          keyPoints: ['Include normal, difficult, and refusal cases.', 'Score evidence and safety as well as wording.', 'Rerun evaluations after meaningful changes.']
        },
        {
          id: 'ai-monitoring',
          title: 'Monitor without collecting unnecessary data',
          minutes: 14,
          paragraphs: [
            'Production monitoring should detect errors, slow requests, rising spend, empty retrieval, and user feedback. Use aggregate metrics and carefully selected samples; full conversation logs can contain personal or confidential information.',
            'Set retention periods, access controls, and a process for deleting or redacting data. Explain to users when AI is involved, what information is processed, and how they can ask for human review.',
            'Establish a safe fallback, such as a standard help page or human queue, when the model provider is unavailable or confidence is low. A graceful fallback is better than silently returning a fabricated answer.'
          ],
          keyPoints: ['Monitor quality, latency, and cost.', 'Minimize and protect logs.', 'Provide a clear fallback and human review path.']
        }
      ],
      quiz: [
        { question: 'Which evaluation set is most useful?', options: ['Only perfect example inputs', 'Representative normal, edge, ambiguous, and refusal examples', 'A single test written by the model'], answerIndex: 1, explanation: 'Coverage of realistic and difficult cases reveals failures before release.' },
        { question: 'What is a privacy-conscious monitoring practice?', options: ['Keep all raw conversations forever', 'Use aggregate signals and minimize retained personal data', 'Allow every employee to view every prompt'], answerIndex: 1, explanation: 'Data minimization reduces privacy risk while preserving operational signals.' },
        { question: 'What should the app do if model confidence is low or the provider is down?', options: ['Invent a response', 'Use a safe fallback or human-review path', 'Disable all access controls'], answerIndex: 1, explanation: 'A safe fallback avoids presenting unreliable output as fact.' }
      ]
    }
  ],
  'course-data-science': [
    {
      id: 'data-question-quality',
      title: 'Ask a useful question and prepare data',
      summary: 'Turn a stakeholder need into a measurable question and understand data limitations.',
      lessons: [
        {
          id: 'data-question',
          title: 'Frame the decision before the analysis',
          minutes: 13,
          paragraphs: [
            'Start by asking what decision the analysis should inform, who will use it, and when. “Understand sales” is too broad. “Which regions had a lower repeat-purchase rate last quarter, and what follow-up should we test?” is specific enough to guide data selection.',
            'Define the population, time period, outcome, and comparison. Write down what evidence would change the decision. This helps avoid collecting unrelated data or searching for a pattern after looking at dozens of variables.',
            'Agree on a simple data dictionary: what each column means, its units, allowed values, and how it was collected. Record who owns the data and whether it contains personal information.'
          ],
          keyPoints: ['Tie analysis to a decision.', 'Define population, timeframe, and outcome.', 'Document fields and data ownership.']
        },
        {
          id: 'data-quality',
          title: 'Check completeness and consistency',
          minutes: 17,
          paragraphs: [
            'Inspect row counts, duplicate records, missing values, impossible values, and inconsistent categories before analysis. A missing value may mean “not recorded,” “not applicable,” or “unknown”; these meanings should not be silently combined.',
            'Check units and dates. A currency column may mix shillings and dollars; a date may be stored in different formats; a customer may appear under several spellings. Correct only with a documented rule that can be repeated.',
            'Keep the original data unchanged. Save a cleaned copy and a short log of transformations, excluded rows, and reasons. This makes review and correction possible later.'
          ],
          keyPoints: ['Inspect missing, duplicate, and impossible values.', 'Use documented, repeatable cleaning rules.', 'Keep raw data and transformation notes.']
        }
      ],
      quiz: [
        { question: 'Which question is best scoped for analysis?', options: ['Understand sales', 'Which regions had lower repeat purchases last quarter?', 'Find any interesting number'], answerIndex: 1, explanation: 'It defines a comparison, outcome, and timeframe that can inform a decision.' },
        { question: 'What should you do with missing values?', options: ['Replace all with zero', 'Determine what missing means and document the treatment', 'Delete the entire dataset'], answerIndex: 1, explanation: 'Missingness can have different meanings and should not be assumed.' },
        { question: 'Why keep the raw data unchanged?', options: ['To make the work reproducible and reviewable', 'To avoid writing code', 'To hide cleaning decisions'], answerIndex: 0, explanation: 'An untouched source and transformation log make the analysis auditable.' }
      ]
    },
    {
      id: 'data-exploration',
      title: 'Explore data and reason about evidence',
      summary: 'Use summaries and visual checks without confusing correlation with causation.',
      lessons: [
        {
          id: 'data-summary',
          title: 'Summarize distributions',
          minutes: 16,
          paragraphs: [
            'Start with counts, proportions, and distribution summaries. For numeric data, inspect median and range as well as mean because a few extreme observations can pull the mean. For categories, check both counts and missingness.',
            'Visualize one variable at a time before comparing groups. Histograms reveal skew; box plots can expose unusual values; time plots reveal seasonality and gaps. Label axes, units, sample sizes, and the period shown.',
            'An unusual point is a reason to investigate, not automatically a reason to delete. Confirm whether it is a data error, a legitimate rare event, or a change in how the data was collected.'
          ],
          keyPoints: ['Use robust summaries such as median and range.', 'Label charts with units and time period.', 'Investigate outliers before changing data.']
        },
        {
          id: 'data-causality',
          title: 'Separate association from cause',
          minutes: 14,
          paragraphs: [
            'Two measures can move together without one causing the other. Season, price, geography, or a third variable may affect both. A chart or correlation coefficient describes association; by itself it does not identify a causal effect.',
            'Look for a plausible mechanism and consider alternative explanations. When possible, use a well-designed experiment or a credible comparison group. Random assignment can balance many confounders, but experiments still need ethical and operational review.',
            'State the limits clearly. If the data is observational, say that the pattern is associated with the outcome, not that it caused the outcome.'
          ],
          keyPoints: ['Correlation alone does not establish cause.', 'Check confounders and alternative explanations.', 'Use careful language about observational results.']
        }
      ],
      quiz: [
        { question: 'Why compare median and mean?', options: ['The mean can be affected by extreme values', 'The median always proves a cause', 'The two values are always identical'], answerIndex: 0, explanation: 'The median is more resistant to extreme values than the mean.' },
        { question: 'A chart shows that ad spend and sales rise together. What can you conclude?', options: ['Ad spend definitely caused the increase', 'They are associated; other explanations should be checked', 'The data is invalid'], answerIndex: 1, explanation: 'An association alone does not establish a causal relationship.' },
        { question: 'What is a good first response to an unusual data point?', options: ['Delete it immediately', 'Investigate whether it is an error or a real event', 'Change the chart scale until it disappears'], answerIndex: 1, explanation: 'Outliers need context before they are changed or excluded.' }
      ]
    },
    {
      id: 'data-communication',
      title: 'Validate and communicate findings',
      summary: 'Build honest comparisons, explain uncertainty, and make recommendations usable.',
      lessons: [
        {
          id: 'data-validation',
          title: 'Use a fair comparison',
          minutes: 17,
          paragraphs: [
            'For predictive work, separate training and test data so performance is measured on examples the model did not learn from. For time-dependent questions, split chronologically; random shuffling can leak future information into the past.',
            'Choose a baseline before a complex model. A simple rule or previous-period result helps show whether added complexity improves the decision. Select metrics that reflect the cost of errors, not only a score that looks impressive.',
            'Check results across meaningful groups. A strong overall average can hide poor performance for a smaller group. Record the data period, exclusions, assumptions, and limitations.'
          ],
          keyPoints: ['Prevent leakage between training and test data.', 'Compare with a simple baseline.', 'Inspect performance across relevant groups.']
        },
        {
          id: 'data-story',
          title: 'Present a clear, honest recommendation',
          minutes: 12,
          paragraphs: [
            'Lead with the decision and the strongest supported finding. A useful report states what was measured, what changed, how certain the evidence is, and what action should be considered next.',
            'Use a chart only when it clarifies a comparison. Start axes at zero for bars, show units, avoid decorative effects, and provide a text summary so the finding is not conveyed by color alone.',
            'Separate evidence from recommendation. Explain the cost of acting and not acting, name unresolved questions, and propose a small next step that can test the recommendation.'
          ],
          keyPoints: ['State the question, evidence, and uncertainty.', 'Design charts for clear comparison and accessibility.', 'Separate observed results from proposed actions.']
        }
      ],
      quiz: [
        { question: 'For a time-dependent prediction, how should data usually be split?', options: ['Chronologically, so future data does not leak into training', 'Randomly after mixing all dates', 'By removing the date column'], answerIndex: 0, explanation: 'Chronological splitting reflects the direction in which predictions will be made.' },
        { question: 'Why compare a complex model with a baseline?', options: ['To check whether complexity adds useful value', 'To guarantee the model is fair', 'To avoid measuring performance'], answerIndex: 0, explanation: 'A baseline shows whether added complexity improves on a simple approach.' },
        { question: 'What should a recommendation include?', options: ['Only a confident headline', 'Evidence, uncertainty, limitations, and a practical next step', 'A chart without labels'], answerIndex: 1, explanation: 'Decision-makers need both the finding and its limits to act responsibly.' }
      ]
    }
  ],
  'course-cybersecurity': [
    {
      id: 'security-foundations',
      title: 'Protect accounts, devices, and information',
      summary: 'Identify assets, prioritize risk, and apply basic account and device protections.',
      lessons: [
        {
          id: 'security-assets',
          title: 'Know what you are protecting',
          minutes: 13,
          paragraphs: [
            'Security work begins with assets: accounts, devices, business data, services, and the people who depend on them. For each asset, note its owner, purpose, sensitivity, and the impact if it is unavailable or exposed.',
            'A threat is a possible cause of harm; a vulnerability is a weakness that could be used; risk combines likelihood and impact. Use this vocabulary to prioritize work instead of treating every alert as equally urgent.',
            'Start with a simple inventory and a few practical questions: who can access the asset, where is its data stored, how is it backed up, and who should be contacted if something goes wrong?'
          ],
          keyPoints: ['Create an inventory with owners.', 'Distinguish threat, vulnerability, and risk.', 'Prioritize by likely impact and exposure.']
        },
        {
          id: 'security-accounts',
          title: 'Strengthen identity and access',
          minutes: 16,
          paragraphs: [
            'Use a unique password for each account and store it in a reputable password manager. Enable multi-factor authentication, preferably a passkey or authenticator method where available, especially for email, banking, cloud, and administrator accounts.',
            'Grant each person only the access needed for their role. Remove access promptly when a person changes duties or leaves. Review administrator accounts regularly and use a separate admin account for sensitive tasks.',
            'Recovery codes are sensitive: keep them in a protected place and test the recovery process before an emergency. Never share a one-time code with a caller or message sender who asks for it.'
          ],
          keyPoints: ['Use unique passwords and MFA.', 'Apply least privilege and review access.', 'Protect recovery codes and one-time codes.']
        }
      ],
      quiz: [
        { question: 'What does “least privilege” mean?', options: ['Give everyone administrator access', 'Give each person only the access needed for their role', 'Disable all accounts'], answerIndex: 1, explanation: 'Least privilege limits the damage from mistakes or compromised accounts.' },
        { question: 'What is a vulnerability?', options: ['A weakness that could be exploited', 'A verified business asset', 'A completed backup'], answerIndex: 0, explanation: 'A vulnerability is a weakness that may be used to cause harm.' },
        { question: 'A caller asks you to read out a one-time sign-in code. What should you do?', options: ['Share it if they know your name', 'Do not share it; verify through an official channel', 'Send it in a public chat'], answerIndex: 1, explanation: 'One-time codes are credentials and should never be disclosed to an unsolicited caller.' }
      ]
    },
    {
      id: 'security-detection',
      title: 'Reduce common attack paths',
      summary: 'Recognize phishing, maintain systems, and use logs to investigate unusual activity.',
      lessons: [
        {
          id: 'security-phishing',
          title: 'Handle suspicious messages safely',
          minutes: 14,
          paragraphs: [
            'Phishing messages often create urgency, ask for credentials, or direct a person to a look-alike sign-in page. Check the full sender address and destination domain, but remember that a familiar name or polished design is not proof of legitimacy.',
            'Do not open unexpected attachments or approve sign-in prompts you did not initiate. Confirm unusual payment or account requests through a known, separate contact channel. Report suspicious messages using the organization’s process.',
            'If you entered a password, use a trusted device to change it, revoke active sessions where possible, and report the incident promptly. Fast reporting helps protect colleagues who may receive the same message.'
          ],
          keyPoints: ['Verify requests through a separate trusted channel.', 'Do not approve unexpected sign-in prompts.', 'Report credential exposure quickly.']
        },
        {
          id: 'security-updates-logs',
          title: 'Patch and review useful signals',
          minutes: 18,
          paragraphs: [
            'Inventory software and assign an owner for updates. Apply security fixes promptly according to the risk and exposure of each system. Remove unsupported software when possible and keep tested backups for important data.',
            'Logs can show sign-ins, permission changes, software errors, and network events. Restrict who can access logs, keep timestamps consistent, and retain only what the organization needs for investigation and legal obligations.',
            'A single unusual event is not always an attack. Compare it with normal behavior, check context and related events, and record what was reviewed. Preserve evidence and follow the incident process rather than experimenting on a live system.'
          ],
          keyPoints: ['Track software owners and patch priorities.', 'Protect logs and backups.', 'Investigate events with context and preserve evidence.']
        }
      ],
      quiz: [
        { question: 'How should a suspicious request to change payment details be verified?', options: ['Reply to the same email only', 'Use a known, separate contact channel', 'Assume it is safe if the logo is correct'], answerIndex: 1, explanation: 'A separate trusted channel helps detect impersonation.' },
        { question: 'Why keep tested backups?', options: ['To recover important data after loss or ransomware', 'To replace all security updates', 'To make passwords public'], answerIndex: 0, explanation: 'Backups provide a recovery path when data is damaged or unavailable.' },
        { question: 'What is a good response to one unusual log event?', options: ['Assume an attack and delete the log', 'Check related events and context, then document findings', 'Publish the full log online'], answerIndex: 1, explanation: 'Context prevents false conclusions and supports a reliable investigation.' }
      ]
    },
    {
      id: 'security-response',
      title: 'Respond and build more safely',
      summary: 'Use an incident process, report vulnerabilities responsibly, and secure software changes.',
      lessons: [
        {
          id: 'security-incident',
          title: 'Follow an incident response plan',
          minutes: 17,
          paragraphs: [
            'A basic incident plan names a decision-maker and contacts, explains how to report an issue, and lists safe containment steps. Keep a copy that can be reached if email or the main network is unavailable.',
            'When an incident is suspected, record time, affected accounts or devices, and observed symptoms. Preserve evidence, limit further access using approved procedures, and notify the responsible security or IT contact. Do not publicly post sensitive evidence.',
            'After containment, restore from known-good backups, rotate affected credentials, and review what control failed. A short after-action review should produce specific owners and due dates, not blame.'
          ],
          keyPoints: ['Know whom to contact before an incident.', 'Preserve evidence and follow approved containment steps.', 'Turn lessons into tracked improvements.']
        },
        {
          id: 'security-development',
          title: 'Build and test software securely',
          minutes: 18,
          paragraphs: [
            'For web applications, validate inputs on the server, enforce authorization for every protected action, and use parameterized database queries. Escape untrusted content when displaying it. Security controls should be tested at the boundary where data enters or permissions are checked.',
            'Use approved test environments and accounts. Never scan, access, or modify a system without written authorization and a clearly defined scope. Publicly reachable systems are not automatically permission to test them.',
            'If you discover a vulnerability, collect only the evidence needed to describe it, avoid accessing other users’ data, and report it through the organization’s published security contact or coordinated disclosure program.'
          ],
          keyPoints: ['Validate inputs and enforce server-side authorization.', 'Test only within written scope.', 'Report findings responsibly with minimal evidence.']
        }
      ],
      quiz: [
        { question: 'What should an incident plan include?', options: ['Contacts, reporting steps, and safe containment guidance', 'Only a press release', 'Passwords shared in a public document'], answerIndex: 0, explanation: 'People need a clear route to report and respond safely.' },
        { question: 'When is it appropriate to scan a public system?', options: ['Whenever it responds on the internet', 'Only with explicit authorization and defined scope', 'When using a personal laptop'], answerIndex: 1, explanation: 'Public accessibility is not authorization to test a system.' },
        { question: 'What is the safest way to report a discovered vulnerability?', options: ['Access unrelated user data to prove impact', 'Use the organization’s published security contact and minimize evidence', 'Post credentials on a forum'], answerIndex: 1, explanation: 'Responsible disclosure limits harm and gives the owner a chance to investigate.' }
      ]
    }
  ]
};

export const courseVideos: Record<string, { id: string; title: string }[]> = {
  'course-digital-marketing': [
    { id: 'h95cQkEWBx0', title: "Digital Marketing 101 (A Beginner's Guide To Marketing)" },
    { id: 'bixR-KIJKYM', title: 'Digital Marketing In 5 Minutes | What Is Digital Marketing?' },
    { id: 'nU-IIXBWlS4', title: 'Digital Marketing Course Part 1: Tutorial for Beginners' },
  ],
  'course-ai-engineering': [
    { id: 'zjkBMFhNj_g', title: '[1hr Talk] Intro to Large Language Models' },
    { id: 'kCc8FmEb1nY', title: "Let's build GPT: from scratch, in code, spelled out." },
    { id: 'wjZofJX0v4M', title: 'Transformers, the tech behind LLMs | Deep Learning Chapter 5' },
  ],
  'course-data-science': [
    { id: 'r-uOLxNrNk8', title: 'Data Analysis with Python - Full Course for Beginners' },
    { id: 'vmEHCJofslg', title: 'Complete Python Pandas Data Science Tutorial' },
    { id: 'ua-CiDNNj30', title: 'Learn Data Science Tutorial - Full Course for Beginners' },
  ],
  'course-cybersecurity': [
    { id: 'inWWhr5tnEA', title: 'What Is Cyber Security? How It Works' },
    { id: 'zMahtD8TIwc', title: 'Do VPNs Really Protect Privacy? Data & Cybersecurity Insights' },
    { id: '2jU-mLMV8Vw', title: 'Cybersecurity Trends in 2026: Shadow AI, Quantum & Deepfakes' },
  ],
};

export function getCourseUnitCount(modules: CourseModule[]): number {
  return modules.reduce((total, module) => total + module.lessons.length + 1, 0);
}

export function completedCourseUnits(progress: number, unitCount: number): number {
  return Math.min(unitCount, Math.round(progress * unitCount / 100));
}

export function courseProgress(completedUnits: number, unitCount: number): number {
  return unitCount === 0 ? 0 : Math.round(completedUnits * 100 / unitCount);
}

export type LearningUnit =
  | { type: 'lesson'; moduleId: string; lessonId: string }
  | { type: 'quiz'; moduleId: string };

export function getCourseUnits(modules: CourseModule[]): LearningUnit[] {
  return modules.flatMap(module => [
    ...module.lessons.map(lesson => ({ type: 'lesson' as const, moduleId: module.id, lessonId: lesson.id })),
    { type: 'quiz' as const, moduleId: module.id }
  ]);
}
