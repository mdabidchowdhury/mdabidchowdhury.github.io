export type WorksItem = {
  src: string;
  caption: string;
  alt: string;
};

export type WorksCategory =
  | 'Bat UAV'
  | 'Decipede'
  | 'Turtlebot'
  | 'Steel Pipelines'
  | 'ROS 2 SLAM'
  | 'Industry'
  | 'Personal Builds';

export type WorksCollection = {
  key: string;
  title: string;
  subtitle: string;
  category: WorksCategory;
  items: WorksItem[];
};

export const worksFilterCategories = [
  'All',
  'Bat UAV',
  'Decipede',
  'Turtlebot',
  'Steel Pipelines',
  'ROS 2 SLAM',
  'Industry',
  'Personal Builds',
] as const;

export type WorksFilterCategory = (typeof worksFilterCategories)[number];

/**
 * Data-driven gallery store for per-robot and per-project Works.
 * To add or remove photos for any project (including solo builds), edit its `items` array:
 * { src: '/assets/works/<folder>/<file>.jpg', caption: 'Figure caption', alt: 'Accessible alt text' }
 */
export const worksCollections: Record<string, WorksCollection> = {
  'bat-uav': {
    key: 'bat-uav',
    title: 'Bat-inspired passive UAV perching',
    subtitle: 'MuJoCo simulation, topology/deformation FEA, and indoor perching trials',
    category: 'Bat UAV',
    items: [
      {
        src: '/assets/works/bat-uav/mujoco-digital-twin.png',
        caption: 'Bat claw-leg assembly digital twin configured inside the MuJoCo physics environment.',
        alt: 'Bat claw-leg assembly digital twin in MuJoCo simulation',
      },
      {
        src: '/assets/works/bat-uav/mujoco-radiomaster.png',
        caption: 'Hardware-in-the-loop MuJoCo UAV digital twin driven via Radiomaster transmitter.',
        alt: 'UAV digital twin in MuJoCo controlled via Radiomaster controller',
      },
      {
        src: '/assets/works/bat-uav/indoor-perched-state.jpg',
        caption: 'Passive-locking claw and leg assembly hanging in a stable indoor perched state.',
        alt: 'Bat-claw UAV system perched indoors on cylindrical target',
      },
      {
        src: '/assets/works/bat-uav/lab-assembly.jpg',
        caption: 'Full UAV and perching mechanism prototype assembled on the lab test bench.',
        alt: 'Assembled bat-inspired perching UAV in laboratory',
      },
      {
        src: '/assets/works/bat-uav/grasp-experiment.jpg',
        caption: 'Bench grasp validation across cylindrical perch geometries.',
        alt: 'Bench grasp experiment on cylindrical perch target',
      },
      {
        src: '/assets/works/bat-uav/leg-topology-fea.jpg',
        caption: 'Static structural topology optimization of the compliant leg linkage.',
        alt: 'Leg structural topology FEA result',
      },
      {
        src: '/assets/works/bat-uav/leg-deformation-fea.jpg',
        caption: 'Total deformation FEA under impact and hanging load conditions.',
        alt: 'Leg deformation FEA contour under perching load',
      },
      {
        src: '/assets/works/bat-uav/rl-perching-force.jpg',
        caption: 'Reinforcement-learning perching policy evaluation and contact force profile.',
        alt: 'RL perching trajectory and contact force plot',
      },
    ],
  },
  decipede: {
    key: 'decipede',
    title: 'Flexipede (Decipede): modular myriapod robot',
    subtitle: 'Kinematic synthesis, ANSYS Rigid Dynamics, Webots control, and terrain trials',
    category: 'Decipede',
    items: [
      {
        src: '/assets/works/decipede/gravel-brick-terrain.png',
        caption: 'Field traversal across loose gravel and broken brick substrate.',
        alt: 'Decipede robot traversing gravel and broken brick terrain',
      },
      {
        src: '/assets/works/decipede/dense-grass-traversal.png',
        caption: 'Close-up of coupled leg modules navigating dense vegetative terrain.',
        alt: 'Close-up of Decipede navigating dense grass',
      },
      {
        src: '/assets/works/decipede/leaf-litter-traversal.png',
        caption: 'Locomotion trial across uneven dry leaf litter.',
        alt: 'Decipede modular robot walking across dry leaf litter',
      },
      {
        src: '/assets/works/decipede/obstacle-negotiation.png',
        caption: 'Step and rough-block obstacle negotiation tests.',
        alt: 'Obstacle negotiation testing on stairs and rough surface blocks',
      },
      {
        src: '/assets/works/decipede/ansys-rigid-dynamics-gait.gif',
        caption: 'ANSYS Rigid Dynamics multi-body gait simulation across coupled segments.',
        alt: 'ANSYS Rigid Dynamics multi-body gait animation',
      },
      {
        src: '/assets/works/decipede/ansys-total-deformation.png',
        caption: 'ANSYS Rigid Dynamics total deformation across three coupled modules.',
        alt: 'ANSYS Rigid Dynamics total deformation simulation across three modules',
      },
      {
        src: '/assets/works/decipede/webots-python-gait.png',
        caption: 'Webots dynamic simulation environment running the Python gait controller.',
        alt: 'Webots dynamic simulation with Python gait controller',
      },
      {
        src: '/assets/works/decipede/kinematic-synthesis-locus.png',
        caption: 'Kinematic synthesis and foot trajectory locus of the single-DOF leg linkage.',
        alt: 'Kinematic synthesis and trajectory locus of single-DOF leg linkage',
      },
      {
        src: '/assets/works/decipede/substrate-benchmarks.png',
        caption: 'Substrate traversal benchmarks comparing velocity and power scaling.',
        alt: 'Substrate traversal velocity and power consumption benchmark plots',
      },
      {
        src: '/assets/works/decipede/turning-radius-tracking.png',
        caption: 'Turning radius trajectory tracking and circular path fitting.',
        alt: 'Turning radius trajectory tracking and circular path fit',
      },
    ],
  },
  turtlebot: {
    key: 'turtlebot',
    title: 'Biomimetic sea turtle swimming robot',
    subtitle: 'ANSYS CFD/FEA, MuJoCo & Webots digital twins, and pool thrust validation',
    category: 'Turtlebot',
    items: [
      {
        src: '/assets/works/turtlebot/underwater-pool-trial.png',
        caption: 'Full-scale biomimetic sea turtle robot during underwater pool trials.',
        alt: 'Turtlebot bio-inspired swimming robot underwater in test pool',
      },
      {
        src: '/assets/works/turtlebot/mujoco-underwater-twin.png',
        caption: 'MuJoCo digital twin built for fluid-interaction swimming simulation.',
        alt: 'Turtlebot digital twin in MuJoCo underwater simulation framework',
      },
      {
        src: '/assets/works/turtlebot/webots-digital-twin.png',
        caption: 'Webots kinematic and hydrodynamic swimming digital twin.',
        alt: 'Turtlebot digital twin in Webots',
      },
      {
        src: '/assets/works/turtlebot/ansys-cfd-streamlines.png',
        caption: 'ANSYS CFD velocity streamlines around the flapping pectoral fin hydrofoil.',
        alt: 'CFD velocity streamlines on pectoral fin hydrofoil in ANSYS',
      },
      {
        src: '/assets/works/turtlebot/ansys-fea-carapace.png',
        caption: 'ANSYS Static Structural total deformation FEA on the carapace hull.',
        alt: 'ANSYS Static Structural deformation FEA on carapace hull',
      },
      {
        src: '/assets/works/turtlebot/thrust-validation-plots.png',
        caption: 'Webots simulation predictions compared against indoor water-tank thrust measurements.',
        alt: 'Webots simulation versus indoor water tank thrust validation plots',
      },
      {
        src: '/assets/works/turtlebot/thrust-measurement-rig.jpg',
        caption: 'Load-cell hydrofoil thrust measurement rig during water-tank testing.',
        alt: 'Flipper hydrofoil thrust measurement rig during water testing',
      },
      {
        src: '/assets/works/turtlebot/electronics-teleop-packaging.jpg',
        caption: 'Internal electronics and drivetrain packaging paired with wireless teleoperation.',
        alt: 'Internal electronics and drivetrain packaging with teleoperation controller',
      },
    ],
  },
  'steel-pipes': {
    key: 'steel-pipes',
    title: 'Composite overwrapped steel pipelines',
    subtitle: 'ANSYS ACP ply layup, Explicit Dynamics burst simulation, and parametric results',
    category: 'Steel Pipelines',
    items: [
      {
        src: '/assets/works/steel-pipes/explicit-dynamics-burst.gif',
        caption: 'ANSYS Explicit Dynamics simulation of composite-wrapped pipeline rupture under burst pressure.',
        alt: 'ANSYS Explicit Dynamics burst simulation of composite-wrapped steel pipe',
      },
      {
        src: '/assets/works/steel-pipes/explicit-dynamics-pressure.gif',
        caption: 'Explicit Dynamics pressurization sequence showing hoop load containment.',
        alt: 'ANSYS Explicit Dynamics composite-wrapped pipe holding internal pressure',
      },
      {
        src: '/assets/works/steel-pipes/acp-helical-fiber-vectors.png',
        caption: 'ANSYS ACP (Pre) helical fiber orientation vectors across composite plies.',
        alt: 'ANSYS ACP helical fiber direction vectors on composite ply',
      },
      {
        src: '/assets/works/steel-pipes/defect-mesh-refinement.png',
        caption: 'Localized finite element mesh refinement around the machined pipe wall defect.',
        alt: 'Localized mesh refinement around internal pipe wall defect',
      },
      {
        src: '/assets/works/steel-pipes/max-principal-stress.png',
        caption: 'Maximum principal stress concentration around the internal wall defect.',
        alt: 'Maximum principal stress contour around internal pipe defect',
      },
      {
        src: '/assets/works/steel-pipes/burst-pressure-laminates.png',
        caption: 'Burst pressure variation with fiber winding angle across four composite laminates.',
        alt: 'Burst pressure versus fiber wrapping angle across four composite laminates',
      },
      {
        src: '/assets/works/steel-pipes/burst-pressure-comparison.png',
        caption: 'Comparative burst-pressure enhancement across carbon and glass fiber systems.',
        alt: 'Comparative burst pressure performance across composite overwrap materials',
      },
    ],
  },
  'ros2-slam': {
    key: 'ros2-slam',
    title: 'ROS 2 SLAM mapping robot',
    subtitle: 'Differential-drive RPLidar A1 platform with Gazebo simulation and RViz2 mapping',
    category: 'ROS 2 SLAM',
    items: [
      {
        src: '/assets/works/ros2-slam/ros2-slam-demo.gif',
        caption: 'ROS 2 (Jazzy) differential-drive SLAM robot mapping during benchtop trials.',
        alt: 'ROS 2 based LIDAR SLAM differential drive robot in motion',
      },
      {
        src: '/assets/works/ros2-slam/rviz2-occupancy-grid.png',
        caption: 'Live RViz2 occupancy grid map and RPLidar A1 laser scan during enclosure mapping.',
        alt: 'RViz2 live occupancy grid map and laser scan',
      },
      {
        src: '/assets/works/ros2-slam/autonomous-mapping-trial.jpg',
        caption: 'Autonomous SLAM mapping run inside the transparent test enclosure.',
        alt: 'Autonomous mapping trial inside transparent test enclosure',
      },
      {
        src: '/assets/works/ros2-slam/urdf-link-model.jpg',
        caption: 'Simplified geometric URDF link model prepared for Gazebo simulation.',
        alt: 'Simplified geometric URDF link model for Gazebo simulation',
      },
      {
        src: '/assets/works/ros2-slam/internal-packaging-cad.png',
        caption: 'Internal packaging CAD layout for Raspberry Pi, lidar, drivers, and battery module.',
        alt: 'Internal packaging CAD model showing controllers, sensors, and power module',
      },
      {
        src: '/assets/works/ros2-slam/motor-driver-wiring.jpg',
        caption: 'Lateral hardware view showing motor driver interconnections and power harness.',
        alt: 'Lateral view showing motor driver connections and power wiring harness',
      },
    ],
  },
  'lfr-robosoccer': {
    key: 'lfr-robosoccer',
    title: 'Line follower (LFR) & robo-soccer bots',
    subtitle: 'Robotics Club, University of Dhaka — PID line tracking and 4WD competition chassis',
    category: 'Personal Builds',
    items: [
      {
        src: '/assets/works/lfr-robosoccer/assembled-lfr.jpg',
        caption: 'Assembled high-speed line follower robot ready for track calibration.',
        alt: 'Assembled line follower robot',
      },
      {
        src: '/assets/works/lfr-robosoccer/underside-ir-array.jpg',
        caption: 'Underside multi-channel IR phototransistor array and wheel mounting detail.',
        alt: 'Underside multi-channel infrared sensor array and wheel mount',
      },
      {
        src: '/assets/works/lfr-robosoccer/workbench-lipo-setup.jpg',
        caption: 'Line follower platform on the workbench connected for LiPo balance charging.',
        alt: 'Line follower robot on workbench connected to LiPo balance charger',
      },
      {
        src: '/assets/works/lfr-robosoccer/robosoccer-4wd-chassis.jpg',
        caption: 'Fabricated aluminum sheet-metal four-wheel-drive robo-soccer chassis.',
        alt: 'Fabricated aluminum sheet-metal rolling chassis with four-wheel drive',
      },
      {
        src: '/assets/works/lfr-robosoccer/electronics-bay.jpg',
        caption: 'Robo-soccer electronics bay with microcontroller, Bluetooth link, and motor driver.',
        alt: 'Electronics bay with microcontroller, Bluetooth module, and motor controller',
      },
    ],
  },

  'star-innovative-uav': {
    key: 'star-innovative-uav',
    title: 'UAV hardware & control systems — Star Innovative Labs',
    subtitle: 'Multi-rotor avionics, compute board, GPS mast, and power integration',
    category: 'Industry',
    items: [
      {
        src: '/images/star_innovative.jpg',
        caption:
          'Carbon-fiber multi-rotor UAV on the integration bench during flight controller, companion computer, GPS mast, and battery harness assembly at Star Innovative Labs.',
        alt: 'Multi-rotor UAV hardware integration bench at Star Innovative Labs',
      },
    ],
  },

  // --- Solo Personal Projects ---
  'dhaka-physarum': {
    key: 'dhaka-physarum',
    title: 'Dhaka Physarum: bio-inspired transit & monsoon simulator',
    subtitle: 'Taichi CUDA + Tero Poiseuille solver across Dhaka rivers, WorldPop hubs & Copernicus DEM',
    category: 'Personal Builds',
    items: [
      {
        src: '/assets/physarum/showcase_hero_card.webp',
        caption:
          'Executive summary comparing Tero slime backbone vs. MRT Line 6, 4.9 m monsoon flood shift, and four-way transport scorecard.',
        alt: 'Three-panel Dhaka Physarum summary comparing slime backbone, monsoon shift, and scorecard',
      },
      {
        src: '/assets/physarum/p4_slime_vs_planners.webp',
        caption:
          'Four-way benchmark on 18 Dhaka WorldPop hubs comparing Jones Agent Slime, Tero Flow-Conductance, real Dhaka Arterials + MRT-6, and Land-Constrained MST.',
        alt: 'Four-way Dhaka transport network comparison and normalized scorecard bar charts',
      },
      {
        src: '/assets/physarum/showcase_03_monsoon_diff.webp',
        caption:
          'Copernicus GLO-30 DEM monsoon rerouting at 4.9 m inundation (28.4% flooded land) highlighting reinforced high-ground Madhupur Ridge corridors.',
        alt: 'Dry baseline versus 4.9 m monsoon rerouted network and flux delta map for Dhaka',
      },
      {
        src: '/assets/physarum/p3_network_comparison.webp',
        caption:
          'Extracted 1-px Physarum skeleton overlaid directly onto real Dhaka OSM arterials and MRT Line 6 in EPSG:32646.',
        alt: 'Spatial overlay of extracted slime skeleton with Dhaka arterial roads and MRT Line 6',
      },
    ],
  },
  'esp32-radar-guard': {
    key: 'esp32-radar-guard',
    title: 'ESP32-Edge-ML-Radar-Guard',
    subtitle: 'Edge ML Wi-Fi CSI biometric presence detection on ESP32-S3',
    category: 'Personal Builds',
    items: [
      {
        src: '/images/real_lab_results.png',
        caption:
          'Real lab ROC benchmark comparing 1D CNN classifier (AUC = 0.999) against autoencoder baseline (AUC = 0.766) for multi-target Wi-Fi CSI biometric detection.',
        alt: 'ROC curve comparing 1D CNN classifier and autoencoder on real lab Wi-Fi CSI biometric data',
      },
    ],
  },
  'am32-esc-stack': {
    key: 'am32-esc-stack',
    title: 'Custom 4-in-1 55A AM32 ESC & FC stack',
    subtitle: 'KiCad 9.0 PCB layout and autonomous UAV avionics integration',
    category: 'Personal Builds',
    items: [
      {
        src: '/images/esc_pcb2.png',
        caption:
          'KiCad 3D render of the custom 4-in-1 55A AM32 ESC board showing MOSFET half-bridges, gate driver footprints, and ESC-to-FC header.',
        alt: 'KiCad 3D render of 4-in-1 55A AM32 ESC PCB',
      },
      {
        src: '/images/esc_pcb1.png',
        caption:
          'KiCad copper layout and power-plane routing for the 4-in-1 AM32 ESC (M1–M4 motor pads, VBAT, and GND pours).',
        alt: 'KiCad copper layout of 4-in-1 AM32 ESC PCB',
      },
      {
        src: '/images/fc_pcb1.png',
        caption:
          'KiCad 3D render of the companion flight controller PCB featuring the central MCU, peripheral JST headers, and onboard sensor layout.',
        alt: 'KiCad 3D render of custom flight controller PCB',
      },
      {
        src: '/images/fc_pcb2.png',
        caption:
          'KiCad multi-layer trace routing and antenna keep-out layout for the custom flight controller PCB.',
        alt: 'KiCad copper routing layout of custom flight controller PCB',
      },
    ],
  },
  // 'hri-desk-companion': {
  //   key: 'hri-desk-companion',
  //   title: 'ESP32-S3 HRI desk-companion robot',
  //   subtitle: 'ESP32-S3 CAM vision prototype with animated OLED posture assistant',
  //   category: 'Personal Builds',
  //   items: [],
  // },
  'qmk-macropad': {
    key: 'qmk-macropad',
    title: 'Custom 12-key QMK/VIA mechanical macropad',
    subtitle: 'Raspberry Pi Pico 4x3 mechanical macropad with dual rotary encoders',
    category: 'Personal Builds',
    items: [
      {
        src: '/images/qmk-macro-pad.jpg',
        caption:
          'Custom 3D-printed 4×3 mechanical switch macropad enclosure fitted with linear switches and dual top rotary encoder cutouts.',
        alt: '3D-printed 12-key mechanical macropad with red switches and rotary encoder slots',
      },
    ],
  },
  'academic-web-tools': {
    key: 'academic-web-tools',
    title: 'Interactive games & utility web tools',
    subtitle: 'Offline-first PWAs, coding games, and research discovery pipeline',
    category: 'Personal Builds',
    items: [
      {
        src: '/images/browser_games.png',
        caption:
          'Learn by Playing browser coding games hub featuring interactive SQL, Rust, and Python challenge games.',
        alt: 'Screenshot of Learn by Playing browser coding games hub for SQL, Rust, and Python',
      },
      {
        src: '/images/browser_games2.png',
        caption:
          'Sherlock Holmes: The SQL Sleuth — browser SQL detective game with live query editor and Scotland Yard archive schema.',
        alt: 'Screenshot of Sherlock Holmes: The SQL Sleuth browser SQL detective game',
      },
      {
        src: '/images/browser_games3.png',
        caption:
          'The Quartermaster — visual Rust ownership and borrow-checker puzzle game compiling flight-plan steps into live Rust code.',
        alt: 'Screenshot of The Quartermaster Rust ownership puzzle game',
      },
      {
        src: '/images/browser_games4.png',
        caption:
          'The SOC Logger — Pyodide (Python 3.12 WebAssembly) defensive telemetry audit simulator with interactive log datasets.',
        alt: 'Screenshot of The SOC Logger Python telemetry audit game',
      },
      {
        src: '/images/browser_games5.png',
        caption:
          'Red Team Operator CTF Laboratory — sandboxed companion lab with payload de-obfuscation workbench, regex rig, and HTTP builder.',
        alt: 'Screenshot of Red Team Operator CTF Laboratory companion mode',
      },
    ],
  },
  'bench-builds': {
    key: 'bench-builds',
    title: 'Hardware prototyping & bench builds',
    subtitle: 'INA226 power logger, 3S 18650 router UPS, and DC battery conversions',
    category: 'Personal Builds',
    items: [],
  },
};

export function getWorksItems(key?: string): WorksItem[] {
  if (!key) return [];
  return worksCollections[key]?.items ?? [];
}
