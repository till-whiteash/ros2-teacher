/* Lessons 1-7. Data only.
   step: { t: what to do, term: which terminal, cmd, file + code, out: real output, note, s: 'docs' | 'gui' }
     no s   = run on this laptop, output copied from the real run (times shortened, user name changed)
     'docs' = copied from the official docs, not run here
     'gui'  = the command starts here, but the window was not looked at
   quiz option: [text, why it is right or wrong, true if right] */
window.LESSONS = [];

/* small diagram helper: n = node box, t = topic pill, a = arrow, x = plain text */
window.DG = function (h, title, items) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let o = '';
  for (const i of items) {
    if (i[0] === 'n') { const [, x, y, w, a, b] = i; o += `<rect class="d-n" x="${x}" y="${y}" width="${w}" height="${b ? 54 : 40}" rx="9"/><text class="d-nt" x="${x + w / 2}" y="${y + (b ? 23 : 25)}">${esc(a)}</text>` + (b ? `<text class="d-ns" x="${x + w / 2}" y="${y + 42}">${esc(b)}</text>` : ''); }
    if (i[0] === 't') { const [, x, y, w, a] = i; o += `<rect class="d-t" x="${x}" y="${y}" width="${w}" height="34" rx="17"/><text class="d-tt" x="${x + w / 2}" y="${y + 22}">${esc(a)}</text>`; }
    if (i[0] === 'a') { const [, x1, y1, x2, y2, l, dx, dy] = i; o += `<line class="d-a" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ah)"/>` + (l ? `<text class="d-l" x="${(x1 + x2) / 2 + (dx || 0)}" y="${(y1 + y2) / 2 + (dy || -7)}">${esc(l)}</text>` : ''); }
    if (i[0] === 'x') { const [, x, y, a] = i; o += `<text class="d-l" x="${x}" y="${y}">${esc(a)}</text>`; }
  }
  return `<svg viewBox="0 0 420 ${h}" role="img" aria-label="${esc(title)}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="d-h"/></marker></defs>${o}</svg>`;
};

LESSONS.push({
  id: 'setup', title: 'Set up your laptop', goal: 'Open Ubuntu inside Windows and see two ROS 2 programs talk.',
  why: [
    'ROS 2 is a free toolkit for building robot software. It runs best on Ubuntu Linux. Your laptop runs Windows 11, so the practical way is <b>WSL2</b>: a real Ubuntu that lives inside Windows. Linux windows open on your normal desktop.',
    'These lessons use <b>ROS 2 Humble</b> on Ubuntu 22.04, because <b>it is already installed on this laptop</b>. Humble is supported until May 2027. The newest long-term version is Lyrical (Ubuntu 26.04, supported until May 2031). What you learn here carries over; a few commands and install names differ.'
  ],
  diagram: DG(208, 'Windows contains WSL2, which contains Ubuntu 22.04, which contains ROS 2 Humble', [['n', 10, 10, 400, 'Windows 11', 'your normal desktop'], ['a', 210, 66, 210, 88], ['n', 50, 90, 320, 'WSL2: Ubuntu 22.04', 'a real Linux, inside Windows'], ['a', 210, 146, 210, 168], ['t', 100, 170, 220, 'ROS 2 Humble']]),
  steps: [
    { t: 'Open Windows PowerShell and list your Linux systems.', term: 'PowerShell', cmd: 'wsl -l -v', out: '  NAME              STATE           VERSION\n* docker-desktop    Stopped         2\n  Ubuntu-22.04      Stopped         2\n  kali-linux        Stopped         2', note: 'The star marks the default. Here it is <code>docker-desktop</code>, not Ubuntu, so plain <code>wsl</code> opens the wrong one. Always name Ubuntu, as in the next step.' },
    { t: 'Go into Ubuntu, then to your home folder.', term: 'PowerShell', cmd: 'wsl -d Ubuntu-22.04\ncd ~', note: 'From now on, "terminal" means a window where you did this step.' },
    { t: 'Check that ROS 2 is ready.', term: 'Terminal 1', cmd: 'printenv ROS_DISTRO', out: 'humble' },
    { t: 'Start a program that talks.', term: 'Terminal 1', cmd: 'ros2 run demo_nodes_cpp talker', out: "[INFO] [talker]: Publishing: 'Hello World: 1'\n[INFO] [talker]: Publishing: 'Hello World: 2'" },
    { t: 'Open a second Ubuntu terminal and start one that listens.', term: 'Terminal 2', cmd: 'ros2 run demo_nodes_py listener', out: '[INFO] [listener]: I heard: [Hello World: 1]\n[INFO] [listener]: I heard: [Hello World: 2]', note: 'The talker is written in C++ and the listener in Python. ROS 2 lets them talk anyway.' },
    { t: 'Stop both: click each terminal and press Ctrl + C.' }
  ],
  extra: {
    title: 'Only for a new laptop: install from nothing',
    intro: 'You do not need this here. These come from the Microsoft and ROS 2 install pages and were <b>not run</b>.',
    steps: [
      { t: 'In PowerShell as administrator, then restart Windows.', cmd: 'wsl --install -d Ubuntu-22.04', s: 'docs' },
      { t: 'In Ubuntu: turn on the extra package list.', cmd: 'sudo apt install software-properties-common\nsudo add-apt-repository universe\nsudo apt update && sudo apt install curl -y', s: 'docs' },
      { t: 'Add the ROS 2 package source. This step changes from time to time, so copy it from the <a href="https://docs.ros.org/en/humble/Installation/Ubuntu-Install-Debs.html" target="_blank" rel="noopener">official install page</a>.' },
      { t: 'Install ROS 2 and the developer tools.', cmd: 'sudo apt update\nsudo apt upgrade\nsudo apt install ros-humble-desktop\nsudo apt install ros-dev-tools', s: 'docs' },
      { t: 'Load ROS 2 in every new terminal.', cmd: 'echo "source /opt/ros/humble/setup.bash" >> ~/.bashrc', s: 'docs' }
    ]
  },
  mistakes: [
    ['You typed <code>wsl</code> and landed somewhere strange', 'That opened the default system. Leave with <code>exit</code>, then use <code>wsl -d Ubuntu-22.04</code>.'],
    ['<code>ros2</code> is not recognised in PowerShell', 'ROS 2 lives in Ubuntu, not in Windows. Go into Ubuntu first.'],
    ['The listener prints nothing', 'The talker must be running at the same time, in another terminal.']
  ],
  quiz: [
    { a: 'Recall', q: 'What is WSL2 for in this course?', hint: 'Think about which system ROS 2 likes best.', o: [['It runs a real Ubuntu Linux inside Windows', 'Right. ROS 2 is happiest on Ubuntu, and WSL2 gives you one without leaving Windows.', 1], ['It is the Windows version of ROS 2', 'WSL2 knows nothing about robots. It only provides Linux; ROS 2 is installed inside it.'], ['It is a robot simulator', 'Simulators such as Gazebo come much later. WSL2 is just the Linux system.'], ['It turns Python code into C++', 'No conversion happens anywhere. WSL2 only provides Linux.']] },
    { a: 'Predict the output', q: 'ROS 2 Humble is loaded. What does this print?', code: 'printenv ROS_DISTRO', hint: 'ROS versions are called distributions, "distro" for short.', o: [['humble', 'Right. It prints the short name of the loaded ROS 2 version.', 1], ['2', 'That is what <code>ROS_VERSION</code> holds. <code>ROS_DISTRO</code> holds the version name.'], ['ubuntu-22.04', 'That is the Linux version, not the ROS version.'], ['Nothing', 'Printing nothing would mean ROS 2 is <b>not</b> loaded in this terminal.']] },
    { a: 'Find the bug', q: 'Someone opens PowerShell and types this. It fails. Why?', code: 'PS C:\\> ros2 run demo_nodes_cpp talker', hint: 'Look at the prompt on the left.', o: [['They are still in Windows, not in Ubuntu', 'Right. <code>PS C:\\&gt;</code> is a Windows prompt. Run <code>wsl -d Ubuntu-22.04</code> first.', 1], ['The listener must start first', 'Order does not matter. A talker runs fine with nobody listening.'], ['It should be <code>ros run</code>', 'The command really is <code>ros2</code>. The problem is where it was typed.'], ['The talker needs a real robot', 'It is a demo program and needs no hardware.']] },
    { a: 'Fill the blank', q: 'Complete the command that opens the right Linux on this laptop.', code: 'wsl ____ Ubuntu-22.04', text: ['-d', '--distribution'], hint: 'One dash and one letter, for "distribution".', why: '<code>-d</code> picks the distribution by name. Without it you get the default, which on this laptop is docker-desktop.' },
    { a: 'What if', q: 'The talker and listener are running. You stop the talker with Ctrl + C. What does the listener do?', hint: 'The two programs are separate.', o: [['It keeps running but prints nothing new', 'Right. Nodes are independent. The listener just waits for the next message.', 1], ['It crashes', 'One program stopping does not crash the other. That independence is a main reason to use ROS 2.'], ['It repeats the last message forever', 'A listener only prints when a new message arrives.'], ['It becomes the talker', 'A program never changes its job by itself.']] },
    { a: 'Explain why', q: 'Why can a C++ talker and a Python listener understand each other?', hint: 'What do they really share?', o: [['Both use the same ROS 2 message format', 'Right. The message is the shared language. What each program is written in does not matter.', 1], ['Python is secretly turned into C++', 'Both stay as they are. Only the messages are common.'], ['They run in the same terminal', 'They were in two different terminals.'], ['They cannot; it only looks that way', 'You saw it work. Mixing languages is normal in ROS 2.']] }
  ]
});

LESSONS.push({
  id: 'big-picture', title: 'The big picture, and sourcing', goal: 'Know the main words, and why every terminal needs one special line.',
  why: [
    'A robot program is not one giant file. It is many small programs, called <b>nodes</b>, that each do one job: read the camera, find the ball, drive the motors. ROS 2 gives them ways to talk:',
    '<b>Topics</b> are a stream anyone can listen to. <b>Services</b> are a question and an answer. <b>Actions</b> are a long job with progress reports. <b>Parameters</b> are settings.',
    '<b>Sourcing</b> means running a setup file so that this terminal knows where ROS 2 is. It only affects the terminal you run it in. That is why people put it in <code>~/.bashrc</code>, a file that runs each time a terminal opens.'
  ],
  diagram: DG(210, 'Camera node sends images to a vision node, which sends the ball position to a brain node, which sends speed to a motor node', [['n', 10, 10, 180, 'camera', 'takes pictures'], ['a', 190, 37, 228, 37], ['n', 230, 10, 180, 'vision', 'finds the ball'], ['a', 320, 66, 320, 138, 'ball position', -58, 4], ['n', 230, 140, 180, 'brain', 'decides'], ['a', 230, 167, 192, 167], ['n', 10, 140, 180, 'motors', 'moves the robot']]),
  steps: [
    { t: 'See what sourcing sets.', term: 'Terminal 1', cmd: 'printenv | grep -i ROS_', out: 'ROS_VERSION=2\nROS_PYTHON_VERSION=3\nROS_LOCALHOST_ONLY=0\nROS_DISTRO=humble' },
    { t: 'Look at the last line of your startup file.', term: 'Terminal 1', cmd: 'tail -1 ~/.bashrc', out: 'source /opt/ros/humble/setup.bash', note: 'Already there on this laptop, so ROS 2 loads by itself.' },
    { t: 'See what life is like without it: start a clean shell that skips the startup file.', term: 'Terminal 1', cmd: 'env -i HOME=$HOME PATH=/usr/bin:/bin bash --norc\nros2 topic list', out: 'bash: ros2: command not found' },
    { t: 'Now source by hand, and it works.', term: 'Terminal 1', cmd: 'source /opt/ros/humble/setup.bash\nros2 topic list', out: '/parameter_events\n/rosout', note: 'These two topics exist whenever ROS 2 is used. Type <code>exit</code> to leave the clean shell.' },
    { t: 'Every ROS 2 command has the same shape: <code>ros2</code>, a noun, then a verb. Ask for help at any point.', term: 'Terminal 1', cmd: 'ros2 topic --help' }
  ],
  mistakes: [
    ['<code>ros2: command not found</code>', 'This terminal is not sourced. Run <code>source /opt/ros/humble/setup.bash</code>.'],
    ['It works in one terminal but not another', 'Sourcing belongs to one terminal. Do it in the other one too, or put it in <code>~/.bashrc</code>.'],
    ['You edited <code>~/.bashrc</code> and nothing changed', 'It only runs when a terminal opens. Open a new one.']
  ],
  quiz: [
    { a: 'Recall', q: 'What is a node?', hint: 'One program, one …', o: [['A small program that does one job', 'Right. A robot is many nodes working together.', 1], ['A message between programs', 'That is a message. Nodes are the ones sending and receiving.'], ['A physical part such as a wheel', 'A wheel may have a node controlling it, but the node is the program.'], ['A folder of code', 'That is a package. You meet those in lesson 8.']] },
    { a: 'Predict the output', q: 'In a terminal that was never sourced, what happens?', code: 'ros2 topic list', hint: 'Does this terminal even know where <code>ros2</code> is?', o: [['<code>bash: ros2: command not found</code>', 'Right. Without sourcing, the terminal has never heard of <code>ros2</code>.', 1], ['An empty list', 'To give any list, the command has to run first. It is not found at all.'], ['<code>/parameter_events</code> and <code>/rosout</code>', 'That is what a <b>sourced</b> terminal shows.'], ['ROS 2 is installed automatically', 'Nothing gets installed. The files are there; this terminal just does not know.']] },
    { a: 'What if', q: 'You source ROS 2 in terminal 1, then open terminal 2. Your <code>~/.bashrc</code> has no ROS line. Is terminal 2 ready?', hint: 'Who does sourcing affect?', o: [['No, sourcing only affects the terminal you run it in', 'Right. Each terminal needs it, which is why the line goes in <code>~/.bashrc</code>.', 1], ['Yes, it is set for the whole computer', 'This is the most common beginner belief. It is per terminal.'], ['Yes, if terminal 1 stays open', 'Terminals do not share settings, open or not.'], ['Only after a restart', 'A restart changes nothing here.']] },
    { a: 'Apply', q: 'A robot must send its position ten times a second to anyone who wants it. Which tool fits?', hint: 'It never stops, and there may be many listeners.', o: [['A topic', 'Right. A steady stream with any number of listeners is exactly a topic.', 1], ['A service', 'A service answers one question at a time. You would have to ask ten times a second.'], ['An action', 'Actions are for one long job that finishes, such as "drive to the door".'], ['A parameter', 'Parameters are settings, not a stream of data.']] },
    { a: 'Fill the blank', q: 'Complete the line that loads ROS 2 Humble.', code: '______ /opt/ros/humble/setup.bash', text: ['source', '.'], hint: 'It is also the name of this skill.', why: '<code>source</code> runs the file inside the current terminal, so its settings stay. A single dot does the same.' },
    { a: 'Compare', q: 'What is the difference between a service and an action?', hint: 'Think about how long the job takes.', o: [['A service is a quick question and answer; an action is a long job with progress', 'Right. Actions can also be cancelled halfway.', 1], ['A service is for Python and an action is for C++', 'Both work in both languages.'], ['An action is just a faster service', 'Actions are made for slow jobs, not fast ones.'], ['There is no difference', 'They look alike, but only actions give feedback and can be cancelled.']] }
  ]
});

LESSONS.push({
  id: 'nodes', title: 'Nodes', goal: 'Start nodes, list them and look inside one.',
  why: [
    'You will use <b>turtlesim</b>, a tiny practice robot: a turtle that draws as it moves. It behaves like a real robot, but nothing can break.',
    'To start any node you need two names: the <b>package</b> (the box it comes in) and the <b>executable</b> (the program in the box). The running node then has its own name, which can be different again.'
  ],
  diagram: DG(120, 'ros2 run needs a package name and an executable name', [['x', 210, 20, 'ros2 run turtlesim turtle_teleop_key'], ['n', 10, 40, 190, 'turtlesim', 'package: the box'], ['n', 220, 40, 190, 'turtle_teleop_key', 'executable: the program'], ['x', 210, 114, 'running node name: /teleop_turtle']]),
  steps: [
    { t: 'See which programs the package holds.', term: 'Terminal 1', cmd: 'ros2 pkg executables turtlesim', out: 'turtlesim draw_square\nturtlesim mimic\nturtlesim turtle_teleop_key\nturtlesim turtlesim_node' },
    { t: 'Start the turtle. A blue window opens.', term: 'Terminal 1', cmd: 'ros2 run turtlesim turtlesim_node', out: '[INFO] [turtlesim]: Starting turtlesim with node name /turtlesim\n[INFO] [turtlesim]: Spawning turtle [turtle1] at x=[5.544445], y=[5.544445], theta=[0.000000]' },
    { t: 'Start the keyboard control. Click this terminal, then press the arrow keys.', term: 'Terminal 2', cmd: 'ros2 run turtlesim turtle_teleop_key', out: "Reading from keyboard\n---------------------------\nUse arrow keys to move the turtle.\nUse G|B|V|C|D|E|R|T keys to rotate to absolute orientations. 'F' to cancel a rotation.\n'Q' to quit." },
    { t: 'List the running nodes.', term: 'Terminal 3', cmd: 'ros2 node list', out: '/teleop_turtle\n/turtlesim' },
    { t: 'Look inside one.', term: 'Terminal 3', cmd: 'ros2 node info /turtlesim', out: '/turtlesim\n  Subscribers:\n    /turtle1/cmd_vel: geometry_msgs/msg/Twist\n  Publishers:\n    /turtle1/pose: turtlesim/msg/Pose\n  Service Servers:\n    /spawn: turtlesim/srv/Spawn\n  Action Servers:\n    /turtle1/rotate_absolute: turtlesim/action/RotateAbsolute\n  (shortened)', note: 'This is the most useful question you can ask about a node: what goes in, what comes out.' }
  ],
  mistakes: [
    ['<code>Package \'turtlesimm\' not found</code>', 'The first name is misspelled, or its package is not installed or not sourced.'],
    ['<code>No executable found</code>', 'The package is fine; the second name is wrong. Check with <code>ros2 pkg executables</code>.'],
    ['Arrow keys do nothing', 'Click the <b>keyboard terminal</b>, not the turtle window. The terminal needs the key presses.']
  ],
  quiz: [
    { a: 'Recall', q: 'In <code>ros2 run A B</code>, what are A and B?', hint: 'First the box, then what is in it.', o: [['A is the package, B is the executable', 'Right. The box first, then the program inside it.', 1], ['A is the executable, B is the package', 'It is the other way round.'], ['A is the node, B is the topic', 'Neither is needed to start a program.'], ['A is the language, B is the file', 'ROS 2 does not ask which language it is.']] },
    { a: 'Find the bug', q: 'What is wrong here?', code: '$ ros2 run turtlesim turtlesim_nod\nNo executable found', hint: 'The message does not complain about the package.', o: [['The executable name is misspelled', 'Right. It should be <code>turtlesim_node</code>.', 1], ['turtlesim is not installed', 'Then you would see <code>Package \'turtlesim\' not found</code>.'], ['ROS 2 is not sourced', 'Then <code>ros2</code> itself would not be found.'], ['Another turtle is already running', 'You can run several. That gives no such error.']] },
    { a: 'Predict the output', q: 'Only this is running. What does <code>ros2 node list</code> show?', code: 'ros2 run turtlesim turtlesim_node', hint: 'The startup message tells you the node name.', o: [['<code>/turtlesim</code>', 'Right. The program is <code>turtlesim_node</code>, but the node calls itself <code>/turtlesim</code>.', 1], ['<code>/turtlesim_node</code>', 'That is the executable. The running node has its own name.'], ['<code>/turtle1</code>', 'That is the turtle on screen, not the program.'], ['Nothing', 'A node is running, so it is listed.']] },
    { a: 'What if', q: 'You close the keyboard terminal. What happens to the turtle window?', hint: 'Separate programs.', o: [['It stays open; the turtle just gets no more commands', 'Right. The two nodes are independent.', 1], ['It closes too', 'Nodes do not close each other.'], ['The turtle keeps repeating the last key', 'turtlesim stops the turtle about a second after the last command.'], ['It shows an error', 'Missing commands are normal, not an error.']] },
    { a: 'Fill the blank', q: 'You want to see what <code>/turtlesim</code> publishes and subscribes to.', code: 'ros2 node ____ /turtlesim', text: ['info'], hint: 'Short for "information".', why: '<code>ros2 node info</code> lists the topics, services and actions of one node.' },
    { a: 'Apply', q: 'A new robot has a node <code>/driver</code> and no manual. What do you run first to learn how to drive it?', hint: 'You want to know what it listens to.', o: [['<code>ros2 node info /driver</code>', 'Right. Its Subscribers list shows which topic takes the drive commands.', 1], ['<code>ros2 run /driver</code>', 'It is already running, and <code>run</code> needs a package and an executable.'], ['<code>ros2 node list</code>', 'That only repeats its name.'], ['<code>ros2 pkg executables</code>', 'That lists programs you could start, not what this one listens to.']] }
  ]
});

LESSONS.push({
  id: 'topics', title: 'Topics', goal: 'Watch data flow between nodes, and drive the turtle by hand.', video: 'topics',
  why: [
    'A <b>topic</b> is a named channel. A node <b>publishes</b> messages to it. Any node that <b>subscribes</b> gets a copy. The nodes do not know about each other. They only have to agree on two things: the topic <b>name</b> and the message <b>type</b>.',
    'Many nodes can publish to one topic and many can listen. By default, if nobody is listening when a message is sent, it is gone.'
  ],
  diagram: DG(230, 'teleop_turtle publishes Twist messages on /turtle1/cmd_vel; turtlesim and topic echo both receive them', [['n', 110, 8, 200, '/teleop_turtle', 'publisher'], ['a', 210, 64, 210, 92, 'Twist messages', 66, 4], ['t', 110, 94, 200, '/turtle1/cmd_vel'], ['a', 170, 130, 110, 164], ['a', 250, 130, 310, 164], ['n', 10, 166, 190, '/turtlesim', 'subscriber'], ['n', 220, 166, 190, 'ros2 topic echo', 'also a subscriber']]),
  steps: [
    { t: 'Start the turtle.', term: 'Terminal 1', cmd: 'ros2 run turtlesim turtlesim_node' },
    { t: 'List the topics with their types.', term: 'Terminal 2', cmd: 'ros2 topic list -t', out: '/parameter_events [rcl_interfaces/msg/ParameterEvent]\n/rosout [rcl_interfaces/msg/Log]\n/turtle1/cmd_vel [geometry_msgs/msg/Twist]\n/turtle1/color_sensor [turtlesim/msg/Color]\n/turtle1/pose [turtlesim/msg/Pose]' },
    { t: 'Read one message from the position topic.', term: 'Terminal 2', cmd: 'ros2 topic echo --once /turtle1/pose', out: 'x: 5.544444561004639\ny: 5.544444561004639\ntheta: 0.0\nlinear_velocity: 0.0\nangular_velocity: 0.0\n---', note: 'Leave out <code>--once</code> to keep watching. Stop with Ctrl + C.' },
    { t: 'See what a drive command is made of.', term: 'Terminal 2', cmd: 'ros2 interface show geometry_msgs/msg/Twist', out: '# This expresses velocity in free space broken into its linear and angular parts.\n\nVector3  linear\n\tfloat64 x\n\tfloat64 y\n\tfloat64 z\nVector3  angular\n\tfloat64 x\n\tfloat64 y\n\tfloat64 z', note: '<code>linear.x</code> is forward speed. <code>angular.z</code> is turning speed; positive turns left.' },
    { t: 'Be the publisher: send one command yourself. The turtle drives an arc.', term: 'Terminal 2', cmd: 'ros2 topic pub --once /turtle1/cmd_vel geometry_msgs/msg/Twist "{linear: {x: 2.0}, angular: {z: 1.8}}"', out: 'publisher: beginning loop\npublishing #1: geometry_msgs.msg.Twist(linear=geometry_msgs.msg.Vector3(x=2.0, y=0.0, z=0.0), angular=geometry_msgs.msg.Vector3(x=0.0, y=0.0, z=1.8))' },
    { t: 'Send it once a second and the turtle keeps circling. Stop with Ctrl + C.', term: 'Terminal 2', cmd: 'ros2 topic pub --rate 1 /turtle1/cmd_vel geometry_msgs/msg/Twist "{linear: {x: 2.0}, angular: {z: 1.8}}"' },
    { t: 'Measure how often the position is sent.', term: 'Terminal 2', cmd: 'ros2 topic hz /turtle1/pose', out: 'average rate: 62.531\n\tmin: 0.015s max: 0.017s std dev: 0.00048s window: 64' },
    { t: 'See the connections as a picture.', term: 'Terminal 3', cmd: 'ros2 run rqt_graph rqt_graph', s: 'gui' }
  ],
  mistakes: [
    ['<code>Waiting for at least 1 matching subscription(s)...</code> forever', 'Nobody listens on that name. Almost always a typo, such as <code>/turtle1/cmd_vell</code>. Compare with <code>ros2 topic list</code>.'],
    ['<code>Value \'2.0\' is expected to be a dictionary but is a float</code>', '<code>linear</code> has parts inside it. Write <code>linear: {x: 2.0}</code>, not <code>linear: 2.0</code>.'],
    ['Strange errors about the message text', 'Keep a space after each colon: <code>x: 2.0</code>. And keep the quotes around the whole message.']
  ],
  quiz: [
    { a: 'Recall', q: 'Which two things must match for a publisher and a subscriber to connect?', hint: 'Not the node names.', o: [['Topic name and message type', 'Right. That is the whole agreement (plus compatible quality settings, which you meet later).', 1], ['Node name and package', 'Nodes do not know each other at all.'], ['Programming language and topic name', 'C++ and Python nodes talk happily.'], ['Start time and message type', 'They can start in any order.']] },
    { a: 'Predict the output', q: 'The turtle has just started and has not moved. What is <code>theta</code> in this output?', code: 'ros2 topic echo --once /turtle1/pose', hint: 'The startup message showed x, y and theta.', o: [['<code>0.0</code>', 'Right. It starts facing right, and that direction is 0.', 1], ['<code>5.544444561004639</code>', 'That is x and y, the middle of the window.'], ['<code>90.0</code>', 'ROS uses radians, and it starts facing right.'], ['Nothing is printed until it moves', 'The position is sent all the time, about 62 times a second.']] },
    { a: 'Find the bug', q: 'This waits forever. Why?', code: 'ros2 topic pub --once /turtle1/cmd_vell geometry_msgs/msg/Twist "{linear: {x: 2.0}}"\nWaiting for at least 1 matching subscription(s)...', hint: 'Read the topic name slowly.', o: [['The topic name has a typo, so nobody is listening', 'Right: <code>cmd_vell</code>. ROS 2 does not call this an error, because a new name is simply a new topic.', 1], ['<code>angular</code> is missing', 'Parts you leave out become 0. That is allowed.'], ['<code>--once</code> needs a number', 'It takes none.'], ['The type is wrong', 'Twist is right for driving. Look at the name.']] },
    { a: 'Fill the blank', q: 'Make the turtle drive straight ahead at speed 1.', code: '"{linear: {____: 1.0}}"', text: ['x'], hint: 'Forward is one of x, y, z.', why: 'In ROS, x points forward, y points left and z points up.' },
    { a: 'What if', q: 'You run <code>ros2 topic echo</code> on <code>/turtle1/cmd_vel</code> in two terminals and press one arrow key. Who gets the message?', hint: 'A topic is a broadcast.', o: [['Both terminals and the turtle', 'Right. Every subscriber gets its own copy.', 1], ['Only the terminal opened first', 'There is no queue where the first one takes it.'], ['The terminals, but the turtle no longer moves', 'Listening never takes a message away from others.'], ['They share it, half each', 'Everybody gets the full message.']] },
    { a: 'Compare', q: 'You send one command with <code>--once</code>, then use <code>--rate 1</code>. What is different?', hint: 'turtlesim stops about a second after the last command.', o: [['<code>--once</code> gives one short move; <code>--rate 1</code> keeps it moving', 'Right. Many robots stop when commands stop, for safety, so you must keep sending.', 1], ['<code>--rate 1</code> sets the speed to 1', 'The rate is how often it is sent. The speed is inside the message.'], ['There is no difference', 'Try both and watch the turtle.'], ['<code>--once</code> is ignored if the turtle is moving', 'It is received at any time.']] },
    { a: 'Apply', q: 'The robot has a new laser sensor, but your node hears nothing. Which check comes first?', hint: 'Is anything being sent at all?', o: [['<code>ros2 topic hz</code> on the laser topic', 'Right. If there is no rate, the problem is on the sender side. If there is one, look at your own node.', 1], ['Reinstall ROS 2', 'Slow, and it almost never helps. Look first.'], ['Rewrite the node in C++', 'The language is not the reason.'], ['Rename the laser node', 'Node names do not matter for topics.']] }
  ]
});

LESSONS.push({
  id: 'services', title: 'Services', goal: 'Ask a node to do something and get an answer.', video: 'services',
  why: [
    'A topic is like a radio: it keeps sending. A <b>service</b> is like asking at a counter: you make one <b>request</b> and get one <b>response</b>. Use it for quick things that happen now and then: clear the screen, add a turtle, switch on a light.',
    'A service type has two parts split by <code>---</code>. Above the line is what you send. Below it is what comes back.'
  ],
  diagram: DG(140, 'A client sends a request to the server and gets a response', [['n', 10, 40, 150, 'client', 'asks'], ['n', 260, 40, 150, '/turtlesim', 'server: answers'], ['a', 162, 54, 258, 54, 'request'], ['a', 258, 82, 162, 82, 'response', 0, 20]]),
  steps: [
    { t: 'Start the turtle.', term: 'Terminal 1', cmd: 'ros2 run turtlesim turtlesim_node' },
    { t: 'List the services.', term: 'Terminal 2', cmd: 'ros2 service list', out: '/clear\n/kill\n/reset\n/spawn\n/turtle1/set_pen\n/turtle1/teleport_absolute\n/turtle1/teleport_relative\n(plus six about parameters)' },
    { t: 'Find the type of one, then see its parts.', term: 'Terminal 2', cmd: 'ros2 service type /spawn\nros2 interface show turtlesim/srv/Spawn', out: 'turtlesim/srv/Spawn\n\nfloat32 x\nfloat32 y\nfloat32 theta\nstring name # Optional.  A unique name will be created and returned if this is empty\n---\nstring name' },
    { t: 'Call it: add a second turtle.', term: 'Terminal 2', cmd: 'ros2 service call /spawn turtlesim/srv/Spawn "{x: 2.0, y: 2.0, theta: 0.2, name: bob}"', out: "requester: making request: turtlesim.srv.Spawn_Request(x=2.0, y=2.0, theta=0.2, name='bob')\n\nresponse:\nturtlesim.srv.Spawn_Response(name='bob')" },
    { t: 'Bob brought his own topics.', term: 'Terminal 2', cmd: 'ros2 topic list', out: '/bob/cmd_vel\n/bob/color_sensor\n/bob/pose\n/parameter_events\n/rosout\n/turtle1/cmd_vel\n/turtle1/color_sensor\n/turtle1/pose' },
    { t: 'Clear the drawing. This one needs no data.', term: 'Terminal 2', cmd: 'ros2 service call /clear std_srvs/srv/Empty', out: 'requester: making request: std_srvs.srv.Empty_Request()\n\nresponse:\nstd_srvs.srv.Empty_Response()' }
  ],
  mistakes: [
    ['<code>waiting for service to become available...</code> forever', 'No node offers that name. Check the spelling with <code>ros2 service list</code>, and that the node is running.'],
    ['The answer is <code>Spawn_Response(name=\'\')</code> and no turtle appears', 'A turtle with that name exists already. The reason is printed in the <b>turtlesim</b> terminal: <code>A turtle named [bob] already exists</code>.'],
    ['Using a service for steady data', 'Asking again and again is slow. If the data keeps coming, use a topic.']
  ],
  quiz: [
    { a: 'Recall', q: 'What does <code>---</code> mean in a service type?', hint: 'Something goes in, something comes out.', o: [['It separates the request from the response', 'Right. Above is what you send, below is what comes back.', 1], ['It marks the end of the file', 'The text goes on below it.'], ['Everything below it is optional', 'Below it is the answer, not optional input.'], ['It is a comment', 'Comments start with <code>#</code>.']] },
    { a: 'Predict the output', q: 'A turtle called bob is already there. You spawn another bob. What comes back?', code: 'ros2 service call /spawn turtlesim/srv/Spawn "{x: 2.0, y: 2.0, theta: 0.2, name: bob}"', hint: 'You do get an answer, but look at the name.', o: [["<code>Spawn_Response(name='')</code>", 'Right. The empty name is how turtlesim says it failed. The reason is in its own terminal.', 1], ["<code>Spawn_Response(name='bob')</code>", 'That is the answer when it works.'], ["<code>Spawn_Response(name='bob2')</code>", 'A new name is only made up when you leave the name empty.'], ['It waits forever', 'Waiting means the service does not exist. This one exists and says no.']] },
    { a: 'Find the bug', q: 'What is wrong?', code: 'ros2 service call /spwan turtlesim/srv/Spawn "{x: 2.0}"\nwaiting for service to become available...', hint: 'Compare with the service list.', o: [['The service name is misspelled', 'Right: <code>/spwan</code>. ROS 2 politely waits for a service that will never come.', 1], ['<code>y</code> is missing', 'Missing parts become 0. That is allowed.'], ['The type is wrong', 'The type is right. Look at the name.'], ['You must be the owner of the turtle', 'There are no owners in turtlesim.']] },
    { a: 'Apply', q: 'Which job suits a service best?', hint: 'Quick, and only now and then.', o: [['Turn the camera light on', 'Right. One request, one quick answer: "done".', 1], ['Send camera pictures', 'That is a stream, so a topic.'], ['Drive to the kitchen', 'That takes long and needs progress, so an action.'], ['Send the battery level every second', 'Steady data, so a topic.']] },
    { a: 'Fill the blank', q: 'Which type name completes this?', code: '$ ros2 service type /clear\nstd_srvs/srv/____', text: ['Empty'], hint: 'It carries no data at all.', why: '<code>std_srvs/srv/Empty</code> has nothing in the request and nothing in the response. "Just do it" is enough.' },
    { a: 'What if', q: 'You spawn a turtle and leave the name empty. What happens?', hint: 'There is a comment in the type.', o: [['It picks a free name, such as turtle2, and tells you', 'Right. That is why the response holds a name.', 1], ['It fails', 'The comment says the name is optional.'], ['The turtle has no name', 'It needs one, because its topics use it.'], ['It replaces turtle1', 'The first turtle is untouched.']] }
  ]
});

LESSONS.push({
  id: 'actions', title: 'Actions', goal: 'Start a long job, watch its progress and see how it can end.', video: 'actions',
  why: [
    'Some jobs take time: "turn to face north", "drive to the kitchen". You want to know how far it is, and be able to stop it. That is an <b>action</b>.',
    'An action has three parts: the <b>goal</b> you send, the <b>feedback</b> while it works, and the <b>result</b> at the end. In the type file they are separated by two <code>---</code> lines, in the order goal, result, feedback.'
  ],
  diagram: DG(180, 'A client sends a goal, gets feedback several times, then one result', [['n', 10, 60, 140, 'client'], ['n', 270, 60, 140, '/turtlesim'], ['a', 80, 58, 338, 58, 'goal: theta 1.57', 0, -14], ['a', 268, 80, 152, 80, 'feedback …', 0, -5], ['a', 338, 104, 82, 104, 'result: delta', 0, 20], ['x', 210, 160, 'the client may cancel at any time']]),
  steps: [
    { t: 'Start the turtle.', term: 'Terminal 1', cmd: 'ros2 run turtlesim turtlesim_node' },
    { t: 'List the actions.', term: 'Terminal 2', cmd: 'ros2 action list -t', out: '/turtle1/rotate_absolute [turtlesim/action/RotateAbsolute]' },
    { t: 'See its three parts.', term: 'Terminal 2', cmd: 'ros2 interface show turtlesim/action/RotateAbsolute', out: '# The desired heading in radians\nfloat32 theta\n---\n# The angular displacement in radians to the starting position\nfloat32 delta\n---\n# The remaining rotation in radians\nfloat32 remaining' },
    { t: 'Send a goal: face up. 1.57 radians is 90 degrees.', term: 'Terminal 2', cmd: 'ros2 action send_goal /turtle1/rotate_absolute turtlesim/action/RotateAbsolute "{theta: 1.57}"', out: 'Waiting for an action server to become available...\nSending goal:\n     theta: 1.57\n\nGoal accepted with ID: fd4d0a7b0e574dfba32c4e6543a42aa7\n\nResult:\n    delta: -1.5520000457763672\n\nGoal finished with status: SUCCEEDED' },
    { t: 'Send another and watch the feedback count down.', term: 'Terminal 2', cmd: 'ros2 action send_goal /turtle1/rotate_absolute turtlesim/action/RotateAbsolute "{theta: -1.57}" --feedback', out: 'Feedback:\n    remaining: -3.122000217437744\n\nFeedback:\n    remaining: -3.1059999465942383\n\nFeedback:\n    remaining: -3.0900001525878906\n(continues until it is close to 0)' },
    { t: 'Send a new goal from terminal 3 while terminal 2 is still turning.', term: 'Terminal 3', cmd: 'ros2 action send_goal /turtle1/rotate_absolute turtlesim/action/RotateAbsolute "{theta: 0.0}"', note: 'Terminal 2 ends with <code>Goal finished with status: ABORTED</code>. In turtlesim, a new goal replaces the old one.' }
  ],
  mistakes: [
    ['The turtle turns to a strange angle', 'ROS uses radians, not degrees. 90 degrees is 1.57, and 180 is 3.14.'],
    ['<code>Goal accepted</code> is taken as "finished"', 'Accepted means "I will try". Wait for the result and its status.'],
    ['No progress is printed', 'Add <code>--feedback</code> at the end.']
  ],
  quiz: [
    { a: 'Recall', q: 'Which three parts make an action?', hint: 'What you want, how it is going, how it ended.', o: [['Goal, feedback, result', 'Right. Feedback comes many times, the result once.', 1], ['Request, response, error', 'Request and response belong to services.'], ['Start, pause, stop', 'You can cancel an action, but these are not its parts.'], ['Publisher, topic, subscriber', 'Those belong to topics.']] },
    { a: 'Predict the output', q: 'A goal is running. A second goal for the same turtle arrives. How does the first one end?', hint: 'One turtle cannot face two ways.', o: [['<code>ABORTED</code>', 'Right. turtlesim drops the old goal. Another robot could choose differently, for example to refuse the new one.', 1], ['<code>SUCCEEDED</code>', 'It never reached its direction.'], ['It waits, then continues', 'turtlesim has no waiting line for goals.'], ['Both programs crash', 'This is normal and handled.']] },
    { a: 'Find the bug', q: 'Someone wants the turtle to turn 90 degrees. What is wrong?', code: 'ros2 action send_goal /turtle1/rotate_absolute turtlesim/action/RotateAbsolute "{theta: 90.0}"', hint: 'Check the unit in the type comment.', o: [['The value must be in radians: 1.57', 'Right. 90 radians is more than 14 full turns, so it ends up facing some other way.', 1], ['<code>--feedback</code> is missing', 'Feedback is optional.'], ['It should be <code>ros2 topic pub</code>', 'Turning to a direction is an action here.'], ['<code>theta</code> should be <code>angle</code>', 'The type calls it <code>theta</code>.']] },
    { a: 'Apply', q: 'Which job needs an action rather than a service?', hint: 'Slow, and you may change your mind.', o: [['Drive to the charging station', 'Right. It takes time, you want progress, and you may need to cancel.', 1], ['Ask for the robot\'s name', 'Instant, so a service.'], ['Clear the map', 'Quick and done, so a service.'], ['Send the wheel speed all the time', 'A steady stream, so a topic.']] },
    { a: 'Fill the blank', q: 'Show progress while it works.', code: 'ros2 action send_goal … "{theta: 1.57}" --________', text: ['feedback'], hint: 'One of the three parts of an action.', why: '<code>--feedback</code> prints every progress message until the result arrives.' },
    { a: 'Trace', q: 'The turtle faces 1.57 and you send the goal <code>-1.57</code>. About what is the first <code>remaining</code> value?', hint: 'Goal minus where it is now.', o: [['-3.14', 'Right. -1.57 minus 1.57 is -3.14. The real run printed -3.12.', 1], ['0', 'It would be 0 at the end.'], ['-1.57', 'That is the goal itself, not the distance to it.'], ['3.14', 'The size is right, but it turns the negative way, to the right.']] }
  ]
});

LESSONS.push({
  id: 'parameters', title: 'Parameters', goal: 'Read, change, save and reload a node\'s settings.',
  why: [
    'A <b>parameter</b> is a setting that belongs to one node: a colour, a top speed, a camera size. You can change it without touching the code.',
    'A change made while the node runs is lost when it stops. To keep it, save the settings to a file and start the node with that file.'
  ],
  diagram: DG(150, 'param set changes the running node; param dump saves to a file; the file is used at the next start', [['n', 110, 8, 200, '/turtlesim', 'background_r = 150'], ['a', 170, 64, 120, 98, 'dump', -26, 4], ['a', 300, 98, 250, 64, 'next start', 46, 6], ['t', 90, 102, 240, 'turtlesim.yaml']]),
  steps: [
    { t: 'Start the turtle, then list its settings.', term: 'Terminal 2', cmd: 'ros2 param list', out: '/turtlesim:\n  background_b\n  background_g\n  background_r\n  qos_overrides./parameter_events.publisher.depth\n  (three more like it)\n  use_sim_time' },
    { t: 'Read one: how much red is in the background.', term: 'Terminal 2', cmd: 'ros2 param get /turtlesim background_r', out: 'Integer value is: 69' },
    { t: 'Change it. The window turns purple at once.', term: 'Terminal 2', cmd: 'ros2 param set /turtlesim background_r 150', out: 'Set parameter successful' },
    { t: 'Save all settings to a file.', term: 'Terminal 2', cmd: 'ros2 param dump /turtlesim > turtlesim.yaml\ncat turtlesim.yaml', out: '/turtlesim:\n  ros__parameters:\n    background_b: 255\n    background_g: 86\n    background_r: 150\n    (more)\n    use_sim_time: false' },
    { t: 'Stop the turtle with Ctrl + C and start it with your file.', term: 'Terminal 1', cmd: 'ros2 run turtlesim turtlesim_node --ros-args --params-file turtlesim.yaml', note: 'Run it in the folder that holds the file. The background is purple from the start.' },
    { t: 'Or set just one value at the start.', term: 'Terminal 1', cmd: 'ros2 run turtlesim turtlesim_node --ros-args -p background_r:=10', note: 'Here you write <code>:=</code>, with no spaces.' }
  ],
  mistakes: [
    ['<code>Wrong parameter type … is of type {integer}, setting it to {string} is not allowed</code>', 'You gave text where a number belongs, such as <code>red</code>. Give a whole number from 0 to 255.'],
    ['<code>cannot be set because it was not declared</code>', 'The node has no setting with that name. Check <code>ros2 param list</code>.'],
    ['Settings are gone after a restart', 'Changes live only while the node runs. Save with <code>dump</code>, load with <code>--params-file</code>.']
  ],
  quiz: [
    { a: 'Recall', q: 'Who owns a parameter?', hint: 'The command always asks for its name.', o: [['One node', 'Right. That is why each command starts with a node name.', 1], ['The whole robot', 'Two nodes can have a setting with the same name and different values.'], ['A topic', 'Topics carry messages. They have no settings like this.'], ['The terminal', 'Terminals have environment variables, which are something else.']] },
    { a: 'Predict the output', q: 'What does this say?', code: 'ros2 param set /turtlesim background_r red', hint: 'What kind of value was it before?', o: [['It fails: wrong type, integer expected', 'Right. A parameter keeps its type. The value stays as it was.', 1], ['Success, and the window turns red', '<code>red</code> is text. The setting wants a number from 0 to 255.'], ['Success, and red becomes 255', 'Nothing translates colour names.'], ['turtlesim crashes', 'The bad value is refused, and the node carries on.']] },
    { a: 'What if', q: 'You set <code>background_r</code> to 150, then restart the turtle in the normal way. What is it now?', hint: 'Did you save?', o: [['69, the starting value', 'Right. Changes live only as long as the node.', 1], ['150', 'Only if you start it with your saved file.'], ['0', 'It goes back to its default, which is 69.'], ['It asks you which one', 'It starts with its defaults and asks nothing.']] },
    { a: 'Find the bug', q: 'What is wrong here?', code: 'ros2 run turtlesim turtlesim_node -p background_r:=10', hint: 'ROS options need an announcement first.', o: [['<code>--ros-args</code> is missing before <code>-p</code>', 'Right. It tells the program that ROS options follow.', 1], ['<code>:=</code> should be <code>=</code>', '<code>:=</code> is right here.'], ['10 is too small', 'Anything from 0 to 255 is fine.'], ['You must use <code>param set</code>', 'That works on a running node. Setting it at the start is fine too.']] },
    { a: 'Fill the blank', q: 'Save the settings of the running turtle.', code: 'ros2 param ____ /turtlesim > turtlesim.yaml', text: ['dump'], hint: 'To put everything out at once.', why: '<code>dump</code> prints every setting, and <code>&gt;</code> sends that text to a file.' },
    { a: 'Apply', q: 'Your robot drives at 0.5 on carpet and 1.0 on tiles. What is the neat way to build that?', hint: 'Same code, two settings.', o: [['A <code>max_speed</code> parameter and two settings files', 'Right. The code stays the same; only the file changes.', 1], ['Two copies of the program', 'Then every fix has to be made twice.'], ['Edit the code each time', 'Slow, and easy to forget.'], ['A topic that sends the speed all day', 'It works, but a setting that rarely changes is a parameter.']] }
  ]
});
