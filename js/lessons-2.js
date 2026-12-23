/* Lessons 8-14. Same format as lessons-1.js */
LESSONS.push({
  id: 'packages', title: 'Workspaces and packages', goal: 'Make your own package, build it and run it.',
  why: [
    'A <b>package</b> is a folder with your code plus two files that describe it. A <b>workspace</b> is a bigger folder that holds your packages. <b>colcon</b> is the tool that builds them.',
    'You only write in <code>src</code>. colcon makes the other three folders: <code>build</code>, <code>install</code> and <code>log</code>. After building you source the workspace, so this terminal can find your new package.'
  ],
  diagram: DG(150, 'Write in src, run colcon build, source install, then ros2 run', [['n', 10, 10, 180, 'src/', 'you write here'], ['a', 192, 37, 228, 37], ['n', 230, 10, 180, 'colcon build', 'in ros2_ws'], ['a', 320, 66, 320, 88], ['n', 230, 90, 180, 'install/', 'made by colcon'], ['a', 228, 117, 192, 117], ['n', 10, 90, 180, 'source, then run', 'in each terminal']]),
  steps: [
    { t: 'Make a workspace and go to its <code>src</code> folder.', term: 'Terminal 1', cmd: 'mkdir -p ~/ros2_ws/src\ncd ~/ros2_ws/src' },
    { t: 'Create a Python package with one ready-made node.', term: 'Terminal 1', cmd: 'ros2 pkg create --build-type ament_python --license Apache-2.0 --node-name my_node my_package', out: 'going to create a new package\npackage name: my_package\nbuild type: ament_python\nnode_name: my_node\ncreating folder ./my_package\ncreating ./my_package/package.xml\ncreating ./my_package/setup.py\ncreating ./my_package/my_package/my_node.py\n(shortened)' },
    { t: 'Go up to the workspace and build.', term: 'Terminal 1', cmd: 'cd ~/ros2_ws\ncolcon build --packages-select my_package', out: 'Starting >>> my_package\nFinished <<< my_package [1.03s]\n\nSummary: 1 package finished [1.45s]' },
    { t: 'Look at what appeared.', term: 'Terminal 1', cmd: 'ls', out: 'build  install  log  src' },
    { t: 'Try to run it. It fails, on purpose: this terminal has not been told about it.', term: 'Terminal 1', cmd: 'ros2 run my_package my_node', out: "Package 'my_package' not found" },
    { t: 'Source the workspace and try again.', term: 'Terminal 1', cmd: 'source install/setup.bash\nros2 run my_package my_node', out: 'Hi from my_package.' },
    { t: 'See your files in Windows, if you like. The dot matters.', term: 'Terminal 1', cmd: 'explorer.exe .', s: 'docs' }
  ],
  mistakes: [
    ['<code>Package \'my_package\' not found</code> after a good build', 'You did not run <code>source install/setup.bash</code> in <b>this</b> terminal.'],
    ['<code>build</code> and <code>install</code> appeared inside <code>src</code>', 'You built in the wrong folder. Delete those extra folders and build in <code>~/ros2_ws</code>.'],
    ['You changed the code but the old version runs', 'Build again. Or build once with <code>colcon build --symlink-install</code>: then edits to existing Python files count at once.']
  ],
  quiz: [
    { a: 'Recall', q: 'In which folder do you write your code?', hint: 'Short for "source".', o: [['<code>src</code>', 'Right. Everything else is made by colcon.', 1], ['<code>build</code>', 'That is colcon\'s working space.'], ['<code>install</code>', 'The finished version goes there. Your edits would be overwritten.'], ['<code>log</code>', 'Only build reports live there.']] },
    { a: 'Predict the output', q: 'The build worked. You open a <b>new</b> terminal and run this. What happens?', code: 'ros2 run my_package my_node', hint: 'What does a new terminal know?', o: [["<code>Package 'my_package' not found</code>", 'Right. A new terminal has ROS 2 (from <code>~/.bashrc</code>), but not your workspace.', 1], ['<code>Hi from my_package.</code>', 'Only after <code>source install/setup.bash</code>.'], ['<code>ros2: command not found</code>', 'ROS 2 itself is loaded. Your package is what is missing.'], ['It builds the package first', '<code>ros2 run</code> never builds.']] },
    { a: 'Find the bug', q: 'What went wrong here?', code: 'cd ~/ros2_ws/src\ncolcon build', hint: 'Look at the folder.', o: [['It should be run in <code>~/ros2_ws</code>', 'Right. Here it puts build, install and log inside <code>src</code>, and makes a mess.', 1], ['<code>colcon</code> needs <code>sudo</code>', 'Never build with <code>sudo</code>. It creates files you cannot edit.'], ['<code>--packages-select</code> is required', 'Without it, everything gets built. That is fine.'], ['You must source first', 'Your workspace gets sourced after building.']] },
    { a: 'Fill the blank', q: 'Make this terminal aware of your built package.', code: 'source ________/setup.bash', text: ['install', '~/ros2_ws/install', './install'], hint: 'The folder with the finished version.', why: 'colcon puts the finished packages and the setup file in <code>install</code>.' },
    { a: 'What if', q: 'You delete <code>build</code>, <code>install</code> and <code>log</code>. What have you lost?', hint: 'Who made them?', o: [['Nothing important; colcon makes them again', 'Right. It is even a common way to fix a strange build. Never delete <code>src</code>.', 1], ['All your code', 'Your code is in <code>src</code>.'], ['ROS 2 itself', 'That is in <code>/opt/ros/humble</code>.'], ['Your packages, for good', 'One <code>colcon build</code> brings them back.']] },
    { a: 'Compare', q: 'What is the difference between a workspace and a package?', hint: 'Which one holds the other?', o: [['A workspace holds many packages', 'Right. A package is one unit you can build and share.', 1], ['A package holds many workspaces', 'It is the other way round.'], ['They are two words for one thing', 'The workspace is the workshop, the package is one product.'], ['A workspace is for C++ and a package for Python', 'Both can hold either language.']] }
  ]
});

LESSONS.push({
  id: 'pubsub', title: 'Write a publisher and a subscriber', goal: 'Write two Python nodes: one sends a battery level, one warns when it is low.', video: 'pubsub',
  why: [
    'Now you write both ends yourself. The <b>publisher</b> uses a timer: once a second it fills in a message and sends it. The <b>subscriber</b> gives ROS a function, called a <b>callback</b>, and ROS runs it for every message.',
    '<code>rclpy.spin(node)</code> keeps the program alive and runs the timers and callbacks. Without it, nothing happens.'
  ],
  diagram: DG(200, 'battery_publisher sends Int32 messages on battery every second to battery_monitor', [['n', 90, 8, 240, 'battery_publisher', 'timer: every 1 second'], ['a', 210, 64, 210, 82], ['t', 110, 84, 200, '/battery  (Int32)'], ['a', 210, 120, 210, 138], ['n', 90, 140, 240, 'battery_monitor', 'callback: on every message']]),
  steps: [
    { t: 'Create a package that uses <code>rclpy</code> and <code>std_msgs</code>.', term: 'Terminal 1', cmd: 'cd ~/ros2_ws/src\nros2 pkg create --build-type ament_python --license Apache-2.0 --dependencies rclpy std_msgs -- my_robot' },
    { t: 'Open a new file in the simple editor nano and paste the publisher. Save with Ctrl + O, Enter. Leave with Ctrl + X.', term: 'Terminal 1', cmd: 'nano my_robot/my_robot/battery_publisher.py', file: 'battery_publisher.py', code: 'PUB', note: 'Paste into the terminal with a right-click or Ctrl + Shift + V.' },
    { t: 'Do the same for the subscriber.', term: 'Terminal 1', cmd: 'nano my_robot/my_robot/battery_monitor.py', file: 'battery_monitor.py', code: 'SUB' },
    { t: 'Give both programs a name that <code>ros2 run</code> can use. In <code>setup.py</code>, change the <code>entry_points</code> part to this.', term: 'Terminal 1', cmd: 'nano my_robot/setup.py', file: 'setup.py (only this part)', code: "    entry_points={\n        'console_scripts': [\n            'battery_publisher = my_robot.battery_publisher:main',\n            'battery_monitor = my_robot.battery_monitor:main',\n        ],\n    },", note: 'Read it as: name = package.file:function' },
    { t: 'Build, source and run the publisher. Start at 30 so you do not have to wait.', term: 'Terminal 1', cmd: 'cd ~/ros2_ws\ncolcon build --packages-select my_robot\nsource install/setup.bash\nros2 run my_robot battery_publisher --ros-args -p start_level:=30', out: '[INFO] [battery_publisher]: Battery: 30%\n[INFO] [battery_publisher]: Battery: 25%\n[INFO] [battery_publisher]: Battery: 20%\n[INFO] [battery_publisher]: Battery: 15%' },
    { t: 'Run the monitor in a second terminal.', term: 'Terminal 2', cmd: 'cd ~/ros2_ws\nsource install/setup.bash\nros2 run my_robot battery_monitor', out: '[INFO] [battery_monitor]: Battery is fine: 30%\n[INFO] [battery_monitor]: Battery is fine: 25%\n[INFO] [battery_monitor]: Battery is fine: 20%\n[WARN] [battery_monitor]: Low battery: 15%', note: 'If you start it later, it misses the first messages.' }
  ],
  mistakes: [
    ['<code>No executable found</code>', 'The line in <code>entry_points</code> is missing or misspelled, or you did not build again after adding it.'],
    ['The node starts and ends at once', '<code>rclpy.spin(node)</code> is missing.'],
    ['Both run but the monitor is silent', 'The topic names differ. Both must say <code>\'battery\'</code>.']
  ],
  quiz: [
    { a: 'Recall', q: 'What is a callback?', hint: 'Who calls it?', o: [['A function that ROS runs when something happens', 'Right: when a message arrives, or a timer goes off. You write it, ROS calls it.', 1], ['A message sent back to the publisher', 'Topics go one way. Nothing is sent back.'], ['A way to restart a node', 'It has nothing to do with restarting.'], ['A function you must call in a loop', 'You never call it yourself. <code>spin</code> takes care of it.']] },
    { a: 'Predict the output', q: 'The battery level is exactly 20. What does the monitor print?', code: "if msg.data < 20:\n    self.get_logger().warn(f'Low battery: {msg.data}%')\nelse:\n    self.get_logger().info(f'Battery is fine: {msg.data}%')", hint: 'Is 20 less than 20?', o: [['<code>Battery is fine: 20%</code>', 'Right. 20 is not less than 20. To warn at 20 too, use <code>&lt;=</code>.', 1], ['<code>Low battery: 20%</code>', 'That needs <code>&lt;= 20</code>. The code says <code>&lt; 20</code>.'], ['Both lines', '<code>if</code> and <code>else</code> never both run.'], ['Nothing', 'One of the two always runs.']] },
    { a: 'Trace', q: 'The publisher starts at 12. Which levels does it send?', code: 'self.publisher.publish(msg)\nself.level = max(0, self.level - 5)', hint: '<code>max(0, …)</code> picks the bigger of the two.', o: [['12, 7, 2, 0, 0, …', 'Right. 2 - 5 is -3, and <code>max(0, -3)</code> is 0.', 1], ['12, 7, 2, -3, -8, …', '<code>max(0, …)</code> stops it from going below 0.'], ['7, 2, 0, 0, …', 'It publishes first and subtracts after, so 12 is sent.'], ['12, 7, 2, then it stops', 'The timer keeps going and sends 0.']] },
    { a: 'Find the bug', q: 'This program ends straight away. Why?', code: 'def main():\n    rclpy.init()\n    node = BatteryMonitor()\n    rclpy.shutdown()', hint: 'What keeps a node alive?', o: [['<code>rclpy.spin(node)</code> is missing', 'Right. Nothing waits for messages, so it runs to the end and stops.', 1], ['<code>rclpy.init()</code> must come last', 'It must come first.'], ['The class needs a timer', 'A subscriber needs none. It needs <code>spin</code>.'], ['<code>main</code> needs to return the node', 'The return value is not the problem.']] },
    { a: 'Fill the blank', q: 'Complete the entry point for a file <code>camera.py</code> in package <code>my_robot</code>.', code: "'camera = my_robot.camera:____',", text: ['main'], hint: 'The function that starts everything.', why: 'The pattern is name = package.file:function, and the function here is <code>main</code>.' },
    { a: 'What if', q: 'In the monitor you change <code>\'battery\'</code> to <code>\'Battery\'</code>. What happens?', hint: 'Capital letters count.', o: [['It runs, but receives nothing', 'Right. It is now a different topic, and ROS 2 does not call that an error.', 1], ['An error at the start', 'Any valid name is accepted, even if nobody uses it.'], ['It still works', 'Names must be exactly the same, capitals included.'], ['The publisher changes to match', 'Nodes never adjust to each other.']] },
    { a: 'Apply', q: 'You want the level ten times a second instead of once. What do you change?', code: 'self.timer = self.create_timer(1.0, self.send_level)', hint: 'The number is seconds between calls.', o: [['<code>1.0</code> to <code>0.1</code>', 'Right. Every 0.1 seconds is ten times a second.', 1], ['<code>1.0</code> to <code>10.0</code>', 'That is once every ten seconds.'], ['The <code>10</code> in <code>create_publisher</code>', 'That is the queue size: how many messages may wait.'], ['Call <code>send_level</code> ten times', 'Then ten come at once, not spread out.']] }
  ]
});

LESSONS.push({
  id: 'launch', title: 'Launch files', goal: 'Start several nodes, with settings, using one command.',
  why: [
    'A real robot has many nodes. Opening a terminal for each one gets old fast. A <b>launch file</b> lists the nodes to start and their settings. Here it is a small Python file.',
    'One thing surprises everybody: the launch file must be <b>installed</b> with your package. That takes one extra line in <code>setup.py</code>.'
  ],
  diagram: DG(150, 'One ros2 launch command starts both battery nodes', [['n', 90, 8, 240, 'battery_launch.py', 'one command'], ['a', 160, 64, 110, 88], ['a', 260, 64, 310, 88], ['n', 5, 90, 200, 'battery_publisher', 'start_level: 30'], ['n', 215, 90, 200, 'battery_monitor']]),
  steps: [
    { t: 'Make a <code>launch</code> folder and create the file.', term: 'Terminal 1', cmd: 'cd ~/ros2_ws/src/my_robot\nmkdir launch\nnano launch/battery_launch.py', file: 'battery_launch.py', code: 'LAUNCH' },
    { t: 'In <code>setup.py</code>, add the first line at the very top, and the marked line inside <code>data_files</code>.', term: 'Terminal 1', cmd: 'nano setup.py', file: 'setup.py (two changes)', code: "from glob import glob                      # add this at the top\nfrom setuptools import find_packages, setup\n\n    data_files=[\n        ('share/ament_index/resource_index/packages',\n            ['resource/' + package_name]),\n        ('share/' + package_name, ['package.xml']),\n        ('share/' + package_name + '/launch', glob('launch/*_launch.py')),   # add this\n    ]," },
    { t: 'Build, source and launch.', term: 'Terminal 1', cmd: 'cd ~/ros2_ws\ncolcon build --packages-select my_robot\nsource install/setup.bash\nros2 launch my_robot battery_launch.py', out: '[INFO] [battery_publisher-1]: process started with pid [1171]\n[INFO] [battery_monitor-2]: process started with pid [1173]\n[battery_publisher-1] [INFO] [battery_publisher]: Battery: 30%\n[battery_monitor-2] [INFO] [battery_monitor]: Battery is fine: 30%\n[battery_publisher-1] [INFO] [battery_publisher]: Battery: 25%\n[battery_monitor-2] [INFO] [battery_monitor]: Battery is fine: 25%', note: 'The name at the start of each line tells you which node is speaking.' },
    { t: 'Stop everything with one Ctrl + C.', note: 'With these two nodes you may see <code>process has died … exit code -2</code>. That is only your Ctrl + C.' }
  ],
  mistakes: [
    ['<code>file \'battery_launch.py\' was not found in the share directory</code>', 'The <code>data_files</code> line is missing, or you did not build again after adding it.'],
    ['<code>NameError: name \'glob\' is not defined</code>', 'Add <code>from glob import glob</code> at the top of <code>setup.py</code>.'],
    ['The file name does not match', 'The line only picks up names that end in <code>_launch.py</code>.']
  ],
  quiz: [
    { a: 'Recall', q: 'What must the function in a Python launch file be called?', hint: 'It describes the launch.', o: [['<code>generate_launch_description</code>', 'Right. ROS 2 looks for exactly this name.', 1], ['<code>main</code>', 'That is for nodes. Launch files are different.'], ['<code>launch</code>', 'Close, but the exact name matters.'], ['Any name', 'ROS 2 must know which function to call.']] },
    { a: 'Predict the output', q: 'What is the first battery level printed?', code: "Node(\n    package='my_robot',\n    executable='battery_publisher',\n    parameters=[{'start_level': 30}],\n)", hint: 'The code says 100, but look at the settings.', o: [['30', 'Right. The launch file overrides the default in the code.', 1], ['100', 'That is the default, used only when nothing else is given.'], ['25', 'It sends first and subtracts after.'], ['0', 'It starts at <code>start_level</code>.']] },
    { a: 'Find the bug', q: 'The build worked, but you get this. What is the most likely cause?', code: "file 'battery_launch.py' was not found in the share directory of package 'my_robot'", hint: 'Building only copies what you list.', o: [['<code>setup.py</code> does not install the launch folder', 'Right. Add the <code>data_files</code> line and build again.', 1], ['The launch file has a Python mistake', 'It was not even found, so it was never read.'], ['The package does not exist', 'It was found; the message shows its name.'], ['You must be in the launch folder', 'With a package name, any folder is fine.']] },
    { a: 'Fill the blank', q: 'Start the launch file.', code: 'ros2 ______ my_robot battery_launch.py', text: ['launch'], hint: 'Not <code>run</code>.', why: '<code>run</code> starts one program. <code>launch</code> starts everything in a launch file.' },
    { a: 'What if', q: 'You add a third <code>Node(...)</code> with the same publisher and <code>start_level</code> 80. What does the monitor see?', hint: 'Many publishers can share a topic.', o: [['Levels from both, mixed: 30, 80, 25, 75, …', 'Right (the order within each second can vary). It is a real source of confusion on robots.', 1], ['Only the first', 'Topics accept messages from every publisher.'], ['Only 80, the newest', 'A new publisher does not replace the old one.'], ['An error because the topic is taken', 'Nobody owns a topic.']] },
    { a: 'Explain why', q: 'Why use a launch file rather than a list of commands in your notes?', hint: 'Think of ten nodes and a teammate.', o: [['Everyone starts the same nodes with the same settings, in one command', 'Right. The start-up becomes part of the project.', 1], ['Nodes run faster', 'They are the same programs at the same speed.'], ['Nodes cannot talk without it', 'You did that in lesson 9.'], ['It builds the package for you', 'You still run <code>colcon build</code>.']] }
  ]
});

LESSONS.push({
  id: 'tf2', title: 'tf2: where is everything?', goal: 'Describe where parts are, and let ROS 2 do the maths.', video: 'tf2',
  why: [
    'A laser on the robot says "wall, 1 metre ahead". Ahead of the <b>laser</b>. But where is that on the <b>map</b>? Each part has its own point of view, called a <b>frame</b>. <b>tf2</b> keeps track of how the frames sit relative to each other.',
    'You tell it each link in the chain: where the robot is on the map, and where the laser is on the robot. tf2 joins the links and answers questions about any two frames. Frames form a tree: each has exactly <b>one parent</b>.'
  ],
  diagram: DG(236, 'Tree: map is the parent of base_link, which is the parent of lidar_link', [['n', 110, 6, 200, 'map', 'the room'], ['a', 210, 62, 210, 88, '1 ahead, 2 left, turned 90°', 108, 5], ['n', 110, 90, 200, 'base_link', 'the robot'], ['a', 210, 146, 210, 172, '0.2 ahead, 0.14 up', 84, 5], ['n', 110, 174, 200, 'lidar_link', 'the laser']]),
  steps: [
    { t: 'Say where the laser is on the robot: 0.2 m ahead, 0.14 m up.', term: 'Terminal 1', cmd: 'ros2 run tf2_ros static_transform_publisher --x 0.2 --y 0 --z 0.14 --yaw 0 --pitch 0 --roll 0 --frame-id base_link --child-frame-id lidar_link', out: "Spinning until stopped - publishing transform\ntranslation: ('0.200000', '0.000000', '0.140000')\nrotation: ('0.000000', '0.000000', '0.000000', '1.000000')\nfrom 'base_link' to 'lidar_link'" },
    { t: 'Say where the robot is on the map: 1 ahead, 2 to the left, turned 90 degrees left.', term: 'Terminal 2', cmd: 'ros2 run tf2_ros static_transform_publisher --x 1 --y 2 --z 0 --yaw 1.5708 --pitch 0 --roll 0 --frame-id map --child-frame-id base_link' },
    { t: 'Ask the question nobody answered directly: where is the laser on the map?', term: 'Terminal 3', cmd: 'ros2 run tf2_ros tf2_echo map lidar_link', out: 'At time 0.0\n- Translation: [1.000, 2.200, 0.140]\n- Rotation: in RPY (degree) [0.000, -0.000, 90.000]\n(shortened)', note: 'The robot faces left, so "0.2 ahead of the robot" becomes 0.2 more in <b>y</b>, not x. tf2 did that for you.' },
    { t: 'Draw the whole tree as a PDF.', term: 'Terminal 3', cmd: 'ros2 run tf2_tools view_frames\nls', out: 'Listening to tf data for 5.0 seconds...\nGenerating graph in frames.pdf file...\n\nframes_2026-12-22_23.24.59.gv\nframes_2026-12-22_23.24.59.pdf', note: 'Open the folder with <code>explorer.exe .</code> and double-click the PDF.' }
  ],
  mistakes: [
    ['<code>Invalid frame ID "map" … frame does not exist</code>, once', 'Normal for the first second while tf2 listens. Only worry if it keeps coming.'],
    ['<code>Invalid frame ID "camera_link"</code>, again and again', 'Nobody publishes that frame. Check the name with <code>view_frames</code>.'],
    ['The robot jumps between two places', 'Two nodes publish the same frame with different parents or positions. Keep one.']
  ],
  quiz: [
    { a: 'Recall', q: 'How many parents can a frame have?', hint: 'It is a tree.', o: [['One', 'Right. That way there is only one path between any two frames, so only one answer.', 1], ['Two', 'Then there could be two different answers to "where is it?".'], ['As many as you like', 'Children can be many. The parent is one.'], ['None', 'Only the top frame has no parent.']] },
    { a: 'Trace', q: 'The robot is at x = 3, y = 0 on the map, not turned. The laser is 0.2 ahead of the robot. Where is it on the map?', hint: 'No turning, so just add.', o: [['x = 3.2, y = 0', 'Right. Without turning, "ahead" is the map\'s x direction.', 1], ['x = 3, y = 0.2', 'That would be true if the robot faced left.'], ['x = 0.2, y = 0', 'That is where it is on the robot, not on the map.'], ['x = 2.8, y = 0', 'That would be behind the robot.']] },
    { a: 'What if', q: 'Same laser, but the robot at x = 3, y = 0 now faces left (90 degrees). Where is the laser?', hint: 'Which way is "ahead" now?', o: [['x = 3, y = 0.2', 'Right. Ahead is now the map\'s y direction.', 1], ['x = 3.2, y = 0', 'That was before the turn.'], ['x = 3, y = -0.2', 'That would be facing right. A positive yaw turns left.'], ['x = 3.2, y = 0.2', 'It is 0.2 in one direction, not both.']] },
    { a: 'Find the bug', q: 'This keeps repeating. What is wrong?', code: 'ros2 run tf2_ros tf2_echo map camera_link\nInvalid frame ID "camera_link" passed to canTransform argument source_frame - frame does not exist', hint: 'Who told tf2 about the camera?', o: [['Nobody publishes a frame called <code>camera_link</code>', 'Right. Start its publisher or correct the name.', 1], ['The camera is unplugged', 'tf2 only knows positions. It never looks at the camera.'], ['<code>map</code> and <code>camera_link</code> are swapped', 'Swapping gives the opposite answer, not this message.'], ['You need to wait longer', 'Once at the start is normal. Repeating is not.']] },
    { a: 'Fill the blank', q: 'Which value turns the robot 90 degrees to the left?', code: '--yaw ______', text: ['1.5708', '1.57', '1.571', '1.5707', '1.570796'], hint: 'Radians again: half of 3.1416.', why: 'Yaw is turning flat on the ground, in radians. 90 degrees is about 1.5708, and positive is left.' },
    { a: 'Apply', q: 'A laser sees a chair 1 m ahead of the laser. What do you need to place the chair on the map?', hint: 'Follow the chain.', o: [['The frames from map to robot and from robot to laser', 'Right. With both links, tf2 converts the point.', 1], ['Only where the robot is', 'Then you are off by the laser\'s place on the robot.'], ['Only where the laser is on the robot', 'Then you still do not know where the robot is.'], ['A second laser', 'One is enough. The missing part is positions.']] }
  ]
});

LESSONS.push({
  id: 'urdf-rviz', title: 'URDF and RViz: see your robot', goal: 'Describe a robot in a file and look at it in 3D.', video: 'urdf-rviz',
  why: [
    'A <b>URDF</b> file describes the robot\'s body. <b>Links</b> are the solid parts. <b>Joints</b> connect two links and say how they may move: <code>fixed</code> does not move, <code>continuous</code> spins like a wheel.',
    'The node <b>robot_state_publisher</b> reads the file and sends the frames to tf2. <b>RViz</b> is a 3D viewer. It shows what the robot <b>believes</b>. It does not simulate anything: no gravity, no crashes.'
  ],
  diagram: DG(150, 'base_link has three children: lidar_link by a fixed joint and two wheels by continuous joints', [['n', 110, 6, 200, 'base_link', 'blue box'], ['a', 150, 62, 72, 92, 'fixed', -26, 0], ['a', 210, 62, 210, 92, 'continuous', 42, 6], ['a', 270, 62, 346, 92], ['n', 4, 94, 132, 'lidar_link'], ['n', 144, 94, 132, 'left_wheel'], ['n', 284, 94, 132, 'right_wheel']]),
  steps: [
    { t: 'Create the robot file.', term: 'Terminal 1', cmd: 'cd ~\nnano two_wheel.urdf', file: 'two_wheel.urdf', code: 'URDF' },
    { t: 'Check it for mistakes.', term: 'Terminal 1', cmd: 'check_urdf two_wheel.urdf', out: 'robot name is: two_wheel\n---------- Successfully Parsed XML ---------------\nroot Link: base_link has 3 child(ren)\n    child(1):  left_wheel\n    child(2):  lidar_link\n    child(3):  right_wheel' },
    { t: 'Publish it.', term: 'Terminal 1', cmd: 'ros2 run robot_state_publisher robot_state_publisher two_wheel.urdf', out: '[INFO] [robot_state_publisher]: got segment base_link\n[INFO] [robot_state_publisher]: got segment left_wheel\n[INFO] [robot_state_publisher]: got segment lidar_link\n[INFO] [robot_state_publisher]: got segment right_wheel', note: 'A warning about <code>robot_description</code> comes first. It is harmless here.' },
    { t: 'The wheels can turn, so ROS wants to know their angle. Send it once a second.', term: 'Terminal 2', cmd: 'ros2 topic pub /joint_states sensor_msgs/msg/JointState "{header: auto, name: [left_wheel_joint, right_wheel_joint], position: [0.5, 0.5]}"' },
    { t: 'Open RViz.', term: 'Terminal 3', cmd: 'rviz2', s: 'gui' },
    { t: 'In the RViz window: set <b>Fixed Frame</b> to <code>base_link</code>. Click <b>Add</b>, choose <b>RobotModel</b>, press OK. Open RobotModel and set <b>Description Topic</b> to <code>/robot_description</code>. Then add <b>TF</b> to see the frames.', note: 'Drag to look around, scroll to zoom.' }
  ],
  mistakes: [
    ['RViz says <code>Frame [map] does not exist</code>', 'Fixed Frame starts as <code>map</code>, which this robot does not have. Set it to <code>base_link</code>.'],
    ['The wheels are missing or white', 'Nobody sends <code>/joint_states</code>. Keep the command in terminal 2 running.'],
    ['<code>parent link [base] of joint … not found</code>', 'The joint names a link that does not exist. Names must match exactly: <code>base_link</code>.']
  ],
  quiz: [
    { a: 'Recall', q: 'What is the difference between a link and a joint?', hint: 'Bones and elbows.', o: [['A link is a solid part; a joint connects two of them', 'Right. Like bones and the elbow between them.', 1], ['A link connects two joints', 'It is the other way round.'], ['Links are for wheels, joints for arms', 'Any robot has both.'], ['A joint is always a motor', 'Many joints are fixed and never move.']] },
    { a: 'Compare', q: 'What is the difference between RViz and a simulator such as Gazebo?', hint: 'Which one has gravity?', o: [['RViz only shows data; a simulator makes a pretend world with physics', 'Right. RViz is the eyes, the simulator is the world.', 1], ['RViz is the newer version of Gazebo', 'They are different tools, often used together.'], ['RViz has physics and Gazebo does not', 'It is the other way round.'], ['Both do the same', 'Drop a robot in mid-air: in Gazebo it falls, in RViz it floats.']] },
    { a: 'Find the bug', q: 'What is wrong?', code: '<joint name="lidar_joint" type="fixed">\n  <parent link="base"/>\n  <child link="lidar_link"/>\n</joint>', hint: 'Look for the link names in the file.', o: [['There is no link called <code>base</code>; it is <code>base_link</code>', 'Right. The program refuses to start.', 1], ['<code>fixed</code> is not a joint type', 'It is, for parts that never move.'], ['A joint needs a colour', 'Colours belong to links.'], ['Parent and child are swapped', 'The laser sits on the base, so the base is the parent.']] },
    { a: 'Predict the output', q: 'Only robot_state_publisher is running; nobody sends <code>/joint_states</code>. Which positions are known?', hint: 'Which parts never move?', o: [['The laser, but not the wheels', 'Right. A fixed joint needs no more information. A wheel needs its angle.', 1], ['All of them', 'The wheel angles are unknown.'], ['None', 'The fixed laser is known at once.'], ['The wheels, but not the laser', 'It is the other way round.']] },
    { a: 'Fill the blank', q: 'A wheel spins without any limit. Which joint type?', code: '<joint name="left_wheel_joint" type="__________">', text: ['continuous'], hint: 'It never has to stop.', why: '<code>continuous</code> turns forever. <code>revolute</code> also turns, but between two limits, like an elbow.' },
    { a: 'What if', q: 'You change the laser\'s position to this. What moves in RViz?', code: '<origin xyz="0.2 0 0.50" rpy="0 0 0"/>', hint: 'x ahead, y left, z up.', o: [['The laser floats higher above the robot', 'Right, once you restart robot_state_publisher so that it reads the file again.', 1], ['The laser moves forward', 'That is x, the first number.'], ['The laser moves left', 'That is y, the second number.'], ['The laser gets bigger', 'The size is in <code>geometry</code>.']] }
  ]
});

LESSONS.push({
  id: 'bags', title: 'Bags and finding problems', goal: 'Record what happened, play it back, and track down faults step by step.',
  why: [
    'A <b>bag</b> is a recording of topics. Record a run once and play it back as often as you like, without the robot. It is the best way to look for a problem that only happens sometimes.',
    'When something does not work, do not guess. Follow the data: <b>Is the node running? Is the topic there? Is data coming? Do the two ends match?</b> The first "no" is where the problem is.'
  ],
  diagram: DG(306, 'Four checks in order: node list, topic list, topic hz, topic info verbose', [['n', 90, 6, 240, 'ros2 node list', 'is it running?'], ['a', 210, 62, 210, 84], ['n', 90, 86, 240, 'ros2 topic list', 'is the name right?'], ['a', 210, 142, 210, 164], ['n', 90, 166, 240, 'ros2 topic hz', 'is data coming?'], ['a', 210, 222, 210, 244], ['n', 90, 246, 240, 'ros2 topic info -v', 'do both ends match?']]),
  steps: [
    { t: 'Start the turtle, and keep it circling.', term: 'Terminal 1', cmd: 'ros2 run turtlesim turtlesim_node' },
    { term: 'Terminal 2', t: 'The circling command.', cmd: 'ros2 topic pub --rate 1 /turtle1/cmd_vel geometry_msgs/msg/Twist "{linear: {x: 2.0}, angular: {z: 1.8}}"' },
    { t: 'Record two topics. After about seven seconds press Ctrl + C.', term: 'Terminal 3', cmd: 'ros2 bag record -o my_drive /turtle1/cmd_vel /turtle1/pose', out: "[INFO] [rosbag2_recorder]: Listening for topics...\n[INFO] [rosbag2_recorder]: Subscribed to topic '/turtle1/pose'\n[INFO] [rosbag2_recorder]: Recording...\n[INFO] [rosbag2_recorder]: Subscribed to topic '/turtle1/cmd_vel'\n[INFO] [rosbag2_recorder]: All requested topics are subscribed. Stopping discovery..." },
    { t: 'See what is in the bag.', term: 'Terminal 3', cmd: 'ros2 bag info my_drive', out: 'Files:             my_drive_0.db3\nBag size:          53.4 KiB\nStorage id:        sqlite3\nDuration:          6.752072751s\nMessages:          430\nTopic information: Topic: /turtle1/cmd_vel | Type: geometry_msgs/msg/Twist | Count: 7 | Serialization Format: cdr\n                   Topic: /turtle1/pose | Type: turtlesim/msg/Pose | Count: 423 | Serialization Format: cdr' },
    { t: 'Stop the circling command in terminal 2. Now play the bag: the turtle drives again, on its own.', term: 'Terminal 3', cmd: 'ros2 bag play my_drive' },
    { t: 'Look closely at both ends of a topic.', term: 'Terminal 3', cmd: 'ros2 topic info /turtle1/cmd_vel --verbose', out: 'Type: geometry_msgs/msg/Twist\n\nPublisher count: 0\n\nSubscription count: 1\n\nNode name: turtlesim\nEndpoint type: SUBSCRIPTION\nQoS profile:\n  Reliability: RELIABLE\n  Durability: VOLATILE\n(shortened)', note: '<b>QoS</b> means quality of service: how carefully messages are delivered. If one end offers less than the other demands, they do not connect.' },
    { t: 'Let ROS 2 check itself.', term: 'Terminal 3', cmd: 'ros2 doctor', out: '(many lines that say "has been updated to a new version")\nAll 5 checks passed', note: 'Those lines only say that newer packages exist. The last line is the one that counts.' }
  ],
  mistakes: [
    ['<code>Output folder \'my_drive\' already exists</code>', 'A bag is never overwritten. Choose another name.'],
    ['<code>offering incompatible QoS. No messages will be received</code>', 'The two ends have different quality settings. Often the sender is <code>best_effort</code> and the listener wants <code>reliable</code>. Make the listener <code>best_effort</code>.'],
    ['Two computers, or two terminals, cannot see each other', 'Compare <code>echo $ROS_DOMAIN_ID</code> in both. Different numbers are separate worlds.'],
    ['The list shows nodes that are gone', 'Run <code>ros2 daemon stop</code> and try again. It starts again by itself.']
  ],
  quiz: [
    { a: 'Recall', q: 'What does a bag hold?', hint: 'What did you list after <code>record</code>?', o: [['Messages from topics, with their times', 'Right. That is why it can play them back at the same pace.', 1], ['A video of the screen', 'No pictures of the screen, only messages.'], ['A copy of your code', 'Only data. Your code stays in <code>src</code>.'], ['The robot\'s settings', 'That was <code>param dump</code>.']] },
    { a: 'Trace', q: 'The pose is sent about 62 times a second. You record for 10 seconds. About how many pose messages?', hint: 'Multiply.', o: [['620', 'Right. The real run had 423 in 6.75 seconds, which is also about 62 a second.', 1], ['62', 'That is one second.'], ['10', 'That would be one a second.'], ['6200', 'One zero too many.']] },
    { a: 'Find the bug', q: 'A listener prints this and receives nothing. What do you change?', code: 'New publisher discovered on topic \'/q\', offering incompatible QoS. No messages will be received from it. Last incompatible policy: RELIABILITY', hint: 'The listener asks for more than the sender offers.', o: [['Make the listener accept <code>best_effort</code>', 'Right. Then what it asks for fits what is offered. Common with sensors.', 1], ['Rename the topic', 'The name matches; they found each other.'], ['Change the message type', 'The message says RELIABILITY, not type.'], ['Restart the laptop', 'The settings would be just the same.']] },
    { a: 'What if', q: 'Terminal 1 has <code>ROS_DOMAIN_ID=5</code>, terminal 2 has no setting. The talker is in 1, the listener in 2. What do you see?', hint: 'No setting means 0.', o: [['The listener stays silent', 'Right. Different domains are separate worlds, and there is no error.', 1], ['It works as usual', 'Both must have the same number.'], ['An error about domains', 'ROS 2 says nothing, which makes this one hard to spot.'], ['It works, but slowly', 'Nothing gets across at all.']] },
    { a: 'Apply', q: 'Your monitor gets no data. The node runs and the topic is in the list. What next?', hint: 'Follow the four checks.', o: [['<code>ros2 topic hz</code> on that topic', 'Right. The third check: is data really coming?', 1], ['Reinstall ROS 2', 'You would learn nothing, and lose an hour.'], ['Rewrite the monitor', 'You do not know yet that it is at fault.'], ['Record a bag', 'If nothing is coming, the bag would be empty.']] },
    { a: 'Fill the blank', q: 'Play your recording back.', code: 'ros2 bag ____ my_drive', text: ['play'], hint: 'Like music.', why: '<code>record</code> saves, <code>info</code> describes, <code>play</code> sends the messages again.' }
  ]
});

LESSONS.push({
  id: 'gazebo', title: 'Gazebo: a pretend world', goal: 'Drive a robot in a simulator that has physics.',
  why: [
    '<b>Gazebo</b> is a simulator. It has gravity, walls and pretend sensors, so you can crash without paying for it. Humble goes with the version called <b>Fortress</b>, whose command is <code>ign gazebo</code>. Newer versions use <code>gz sim</code>, so check which one a tutorial on the internet is for.',
    'Gazebo has its own topics. A small node called a <b>bridge</b> carries messages between Gazebo and ROS 2.',
    '<b>Gazebo is not installed on this laptop yet.</b> The commands below come from the official docs and were not run here.'
  ],
  diagram: DG(208, 'ROS 2 topic pub sends a Twist to the bridge, which passes it to Gazebo', [['n', 90, 6, 240, 'ros2 topic pub', 'ROS 2 side'], ['a', 210, 62, 210, 84], ['t', 60, 86, 300, 'parameter_bridge'], ['a', 210, 122, 210, 144], ['n', 90, 146, 240, 'Gazebo', 'moves vehicle_blue']]),
  steps: [
    { t: 'Install it. About 108 MB to download, 242 packages. It asks for your Ubuntu password.', term: 'Terminal 1', cmd: 'sudo apt update\nsudo apt install ros-humble-ros-gz', s: 'docs' },
    { t: 'Open a world with a small car. The first start can take a minute.', term: 'Terminal 1', cmd: 'ign gazebo -v 4 -r visualize_lidar.sdf', s: 'docs' },
    { t: 'Start the bridge for the drive topic.', term: 'Terminal 2', cmd: 'ros2 run ros_gz_bridge parameter_bridge /model/vehicle_blue/cmd_vel@geometry_msgs/msg/Twist]ignition.msgs.Twist', s: 'docs', note: 'Read it as: topic @ ROS type ] Gazebo type. The <code>]</code> means from ROS 2 to Gazebo. A <code>[</code> would be the other way.' },
    { t: 'Drive the car. It is the same kind of command that moved the turtle.', term: 'Terminal 3', cmd: 'ros2 topic pub /model/vehicle_blue/cmd_vel geometry_msgs/Twist "linear: { x: 0.1 }"', s: 'docs' },
    { t: 'Bring the laser data back to ROS 2, then look at it in RViz.', term: 'Terminal 4', cmd: 'ros2 run ros_gz_bridge parameter_bridge /lidar2@sensor_msgs/msg/LaserScan[ignition.msgs.LaserScan --ros-args -r /lidar2:=/laser_scan', s: 'docs' }
  ],
  mistakes: [
    ['<code>gz: command not found</code>', 'You are following a guide for a newer version. With Fortress the command is <code>ign</code>.'],
    ['The car does not move', 'Is the bridge running? Is the world playing? <code>-r</code> starts it; without it, press the play button.'],
    ['The window is black or very slow', 'Update WSL from PowerShell with <code>wsl --update</code>, and keep your graphics driver up to date.']
  ],
  after: 'That was the last lesson. A good next step is your own <b>ros2-striker</b> project in Documents: it has topics (<code>/ball_position</code>, <code>/cmd_vel</code>), a launch file and shared parameters. Try to explain each part to yourself.',
  quiz: [
    { a: 'Recall', q: 'What does the bridge do?', hint: 'It stands between two sides.', o: [['It carries messages between Gazebo and ROS 2', 'Right. Each side has its own topics, and the bridge translates.', 1], ['It connects two robots', 'It connects the simulator with ROS 2.'], ['It draws the robot', 'Gazebo or RViz does the drawing.'], ['It installs Gazebo', 'That was <code>apt install</code>.']] },
    { a: 'Find the bug', q: 'The laser should come <b>from</b> Gazebo <b>to</b> ROS 2, but nothing arrives. Why?', code: '/lidar2@sensor_msgs/msg/LaserScan]ignition.msgs.LaserScan', hint: 'Look at the bracket.', o: [['The bracket is the wrong way: use <code>[</code>', 'Right. <code>[</code> is Gazebo to ROS 2, <code>]</code> is ROS 2 to Gazebo.', 1], ['The <code>@</code> should be a colon', 'The <code>@</code> is right.'], ['The type should be Twist', 'Twist is for driving. A laser sends LaserScan.'], ['A laser cannot be bridged', 'It can. It is one of the most common uses.']] },
    { a: 'Predict', q: 'You put a robot one metre above the ground in Gazebo and press play. What happens?', hint: 'It has physics.', o: [['It falls', 'Right. Gazebo has gravity.', 1], ['It floats', 'That is what you would see in RViz.'], ['It gives an error', 'Dropping things is quite normal there.'], ['It turns upside down', 'It falls straight down unless something hits it.']] },
    { a: 'Fill the blank', q: 'Start Gazebo Fortress.', code: '___ gazebo -v 4 -r visualize_lidar.sdf', text: ['ign'], hint: 'Short for its old name, Ignition.', why: 'Fortress still uses the old name <code>ign</code>. From Garden on it is <code>gz sim</code>.' },
    { a: 'What if', q: 'You stop the bridge while the car is standing still, then send drive commands from ROS 2. What happens?', hint: 'Who passes the messages on?', o: [['The car stays where it is', 'Right. The commands stay on the ROS 2 side.', 1], ['It drives as before', 'Without the bridge, nothing reaches Gazebo.'], ['Gazebo closes', 'Gazebo does not need the bridge to run.'], ['ROS 2 shows an error', 'Sending to a topic with no listener is allowed.']] },
    { a: 'Compare', q: 'Your code works in Gazebo. Is it ready for the real robot?', hint: 'A simulator is a simplified world.', o: [['A good sign, but test slowly and carefully first', 'Right. Real floors slip, sensors are noisy and batteries sag.', 1], ['Yes, they are the same', 'No simulator is exactly like the real world.'], ['No, the code must be rewritten', 'Mostly not. The same topics are used; that is the point.'], ['Gazebo tells you nothing', 'It finds many mistakes early and safely.']] }
  ]
});
