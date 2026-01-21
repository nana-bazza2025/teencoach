import re

def fix_file(filename):
    with open(filename, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()

    # Define replacements (regex pattern, replacement)
    replacements = [
        (r'Self Care .*?</h3>', 'Self Care 🧖‍♀️</h3>'),
        (r'Friendship .*?</h3>', 'Friendship 👯‍♀️</h3>'),
        (r'Stress Busting .*?</h3>', 'Stress Busting 🧘</h3>'),
        (r'Faith & Focus .*?</h3>', 'Faith & Focus 🕊️</h3>'),
        (r'Daily Glow Up .*?</h2>', 'Daily Glow Up ✨</h2>'),
        (r'Daily Glow Up .*?</h3>', 'Daily Glow Up ✨</h3>'),
        (r'Game Zone .*?</h2>', 'Game Zone 🕹️</h2>'),
        (r'Slime Burster .*?</h3>', 'Slime Burster 🟢</h3>'),
        (r'Neon Racer .*?</h3>', 'Neon Racer 🏎️</h3>'),
        (r'Memory Match .*?</h3>', 'Memory Match 🧠</h3>'),
        (r'Bubble Pop .*?</h3>', 'Bubble Pop 🫧</h3>'),
        (r'Zen Garden .*?</h3>', 'Zen Garden 🧘‍♂️</h3>'),
        (r'Stress Smasher .*?</h3>', 'Stress Smasher 🔨</h3>'),
        (r'Star Catcher .*?</h3>', 'Star Catcher ✨</h3>'),
        (r'Mood Matcher .*?</h3>', 'Mood Matcher 🎨</h3>'),
        (r'Pro Tip .*?</h3>', 'Pro Tip 💡</h3>'),
        (r'Reminder .*?</h3>', 'Reminder ⏰</h3>'),
        (r'Crisis Resources .*?</h2>', 'Crisis Resources 🆘</h2>'),
        (r'Suicide & Crisis Lifeline', 'Suicide & Crisis Lifeline ☎️'),
        (r'Crisis Text Line', 'Crisis Text Line 📱'),
        (r'Trevor Project', 'Trevor Project 🏳️‍🌈'),
        (r'NEDA Eating Disorders', 'NEDA Eating Disorders 🍎'),
        (r'Teen Line', 'Teen Line 📞'),
        (r'Daily Affirmation', 'Daily Affirmation 🕯️'),
        (r'How are you feeling today\?', 'How are you feeling today? 😊'),
        (r'Your Mood This Week', 'Your Mood This Week 📊'),
        (r'Amazing', 'Amazing 🤩'),
        (r'Great', 'Great 😄'),
        (r'Okay', 'Okay 😐'),
        (r'Down', 'Down 😔'),
        (r'Awful', 'Awful 😫'),
        (r'Save Entry', 'Save Entry ✅'),
        (r'New Sheet', 'New Sheet 🔄'),
        (r'Restart', 'Restart 🔄'),
        (r'Clear Sand', 'Clear Sand 🧹'),
        (r'Start Smasher!', 'Start Smasher! 🚀'),
        (r'Start Catching!', 'Start Catching! 🌟'),
        (r'Start Matching!', 'Start Matching! 🎨'),
        (r'Start Race', 'Start Race 🏁'),
        (r'Give Me Another', 'Give Me Another 🎲'),
        (r'Made with .*? by', 'Made with ❤️ by'),
    ]

    for pattern, repl in replacements:
        content = re.sub(pattern, repl, content)

    # Specific fix for characters like ??? or ??
    content = re.sub(r'Back</button>', '← Back</button>', content)
    content = re.sub(r'Games</button>', '← Games</button>', content)

    with open(filename, 'w', encoding='utf-8') as f:
        f.write(content)

if __name__ == "__main__":
    fix_file('index.html')
    # Also fix script.js for the basic ones
    with open('script.js', 'r', encoding='utf-8', errors='ignore') as f:
        s_content = f.read()
    s_content = s_content.replace('Protect your peace, bestie. ??', 'Protect your peace, bestie. 💅')
    s_content = s_content.replace('It\'s a bad day, not a bad life. You got this! ??', 'It\'s a bad day, not a bad life. You got this! 🌈')
    # Add more as needed or just leave as is since we can't easily regex all script strings safely
    with open('script.js', 'w', encoding='utf-8') as f:
        f.write(s_content)
