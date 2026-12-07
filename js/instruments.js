/* Validated screeners (standard public-domain wording) and recovery reflection modules. */
(function(){
const OPTS=[{v:0,t:"Not at all"},{v:1,t:"Several days"},{v:2,t:"More than half the days"},{v:3,t:"Nearly every day"}];
const STEM="Over the last 2 weeks, how often have you been bothered by:";
const PHQ9={id:"phq9",name:"PHQ-9",stem:STEM,options:OPTS,items:[
"Little interest or pleasure in doing things","Feeling down, depressed, or hopeless","Trouble falling or staying asleep, or sleeping too much","Feeling tired or having little energy","Poor appetite or overeating","Feeling bad about yourself — or that you are a failure or have let yourself or your family down","Trouble concentrating on things, such as reading the newspaper or watching television","Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual","Thoughts that you would be better off dead or of hurting yourself in some way"]};
const GAD7={id:"gad7",name:"GAD-7",stem:STEM,options:OPTS,items:[
"Feeling nervous, anxious, or on edge","Not being able to stop or control worrying","Worrying too much about different things","Trouble relaxing","Being so restless that it is hard to sit still","Becoming easily annoyed or irritable","Feeling afraid as if something awful might happen"]};
function phqBand(s){return s<=4?"Minimal":s<=9?"Mild":s<=14?"Moderate":s<=19?"Moderately severe":"Severe";}
function gadBand(s){return s<=4?"Minimal":s<=9?"Mild":s<=14?"Moderate":"Severe";}
function score(inst,answers){const total=answers.reduce((a,b)=>a+(b||0),0);return {total,band:inst.id==="phq9"?phqBand(total):gadBand(total),answers:answers.slice()};}
const TENTH=[
"Looking back on today, was there a moment you felt resentful? Toward whom, and why?",
"Were you selfish or self-seeking anywhere today?",
"Was there anywhere you were dishonest — with others or with yourself?",
"Where were you afraid today?",
"Do you owe anyone an apology or amends?",
"Did you keep something to yourself that you should talk over with your sponsor, counselor, or someone you trust?",
"Were you kind and loving toward others today? What did you do well?",
"What could you have done better, and what's one thing you'll do differently tomorrow?",
"Were you thinking mostly of yourself today, or of what you could do for others? What are you grateful for?"];
const JOURNAL=[
"What triggered a craving or a hard moment today, and what did you do instead of using?",
"HALT check: were you Hungry, Angry, Lonely, or Tired today? What did you do about it?",
"What thought kept coming back today? What would you tell a friend who had that thought?",
"Who did you connect with today, and who could you reach out to tomorrow?",
"Name three things you're grateful for today.",
"What is one thing you did today that your past self couldn't have done?",
"What does a good day in recovery look like for you, and what one step gets you closer to it?",
"Write a few lines to yourself one year from now. What do you hope has changed?",
"What skill did you use when things got hard (breathing, a call, a walk, a meeting)? Did it help?"];
window.Instruments={PHQ9,GAD7,OPTS,score,phqBand,gadBand,TENTH,JOURNAL};
})();
