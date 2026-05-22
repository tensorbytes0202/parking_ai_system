import cv2
import numpy as np
import time
import random

class ParkingCameraSimulator:
    """
    Simulates a live security camera feed overlooking a parking entry/exit lane.
    Draws dynamic graphics, cars, license plates, bounding boxes, and AI overlays.
    Generates MJPEG streaming frames for a beautiful dashboard CCTV monitor.
    """
    def __init__(self):
        # Size of our CCTV feed
        self.width = 800
        self.height = 450
        
        # State tracking for the simulated active vehicle
        self.active_car = None
        self.state = "IDLE"  # "IDLE", "ENTERING", "PROCESSING", "PARKED", "EXITING"
        self.state_timer = 0
        
        # Simulated database of cars to draw
        self.simulated_plates = [
            {"plate": "DL3CAY7788", "brand": "Mercedes-Benz", "model": "E-Class", "color": "Black", "is_blacklist": True, "reason": "Suspected Stolen Vehicle"},
            {"plate": "MH12GP9912", "brand": "Maruti Suzuki", "model": "Swift", "color": "Red", "is_blacklist": False, "reason": ""},
            {"plate": "KA03MM4556", "brand": "Toyota", "model": "Fortuner", "color": "White", "is_blacklist": False, "reason": ""},
            {"plate": "HR26CL0099", "brand": "BMW", "model": "3 Series", "color": "Blue", "is_blacklist": False, "reason": ""},
            {"plate": "UP16TZ4422", "brand": "Hyundai", "model": "Creta", "color": "Grey", "is_blacklist": False, "reason": ""},
            {"plate": "MH02FF1100", "brand": "Tata", "model": "Nexon", "color": "Yellow", "is_blacklist": False, "reason": ""},
            {"plate": "DL1CAB0007", "brand": "Audi", "model": "A6", "color": "Black", "is_blacklist": True, "reason": "Unpaid Parking Tolls"},
        ]
        
        # Coordinates for drawing road & gates
        self.road_y = 280
        self.gate_x = 550
        self.gate_open_angle = 0
        
        # Last detected event payload
        self.last_detection_event = None

    def update(self):
        """
        Updates the physics/state machine of the simulated roadway.
        Every few seconds, a car drives in or out.
        """
        now = time.time()
        if self.active_car is None:
            # Idle time between events
            if now - self.state_timer > 6:
                # Trigger a new car!
                is_entry = random.choice([True, False])
                car_info = random.choice(self.simulated_plates).copy()
                
                # Setup drawing coordinates
                self.active_car = {
                    "info": car_info,
                    "is_entry": is_entry,
                    "x": -150 if is_entry else 500, # Position
                    "y": self.road_y,
                    "speed": 8,
                    "target_x": 380 if is_entry else 850
                }
                self.state = "ENTERING" if is_entry else "EXITING"
                self.state_timer = now
                self.last_detection_event = None
                
        else:
            car = self.active_car
            if self.state in ["ENTERING", "EXITING"]:
                # Move towards the center checkpoint
                if car["is_entry"]:
                    if car["x"] < car["target_x"]:
                        car["x"] += car["speed"]
                    else:
                        # At entry checkpoint, start AI detection processing
                        self.state = "PROCESSING"
                        self.state_timer = now
                        car["speed"] = 0
                else:
                    # Exiting car starts at checkpoint
                    if car["x"] == 500:
                        self.state = "PROCESSING"
                        self.state_timer = now
                        car["speed"] = 0
                    elif car["x"] < car["target_x"]:
                        car["x"] += car["speed"]
                    else:
                        # Left the frame
                        self.active_car = None
                        self.state = "IDLE"
                        self.state_timer = now
            
            elif self.state == "PROCESSING":
                # Hold for 2.5 seconds for AI SCAN
                elapsed = now - self.state_timer
                if elapsed > 2.5:
                    # Scan complete! Fire AI detection payload
                    info = car["info"]
                    self.last_detection_event = {
                        "event": "entry" if car["is_entry"] else "exit",
                        "plate_no": info["plate"],
                        "company": info["brand"],
                        "model": info["model"],
                        "color": info["color"],
                        "is_blacklist": info["is_blacklist"],
                        "reason": info["reason"]
                    }
                    
                    # Move barrier
                    self.state = "GATE_OPENING"
                    self.state_timer = now
                    car["speed"] = 8
            
            elif self.state == "GATE_OPENING":
                # Animate gate lifting
                if self.gate_open_angle < 90:
                    self.gate_open_angle += 10
                else:
                    self.state = "MOVING_AWAY"
                    self.state_timer = now
            
            elif self.state == "MOVING_AWAY":
                # Drive out of view
                car = self.active_car
                car["x"] += car["speed"]
                # Close gate slowly
                if self.gate_open_angle > 0:
                    self.gate_open_angle -= 5
                
                # Check if off-screen
                if car["x"] > self.width + 100:
                    self.active_car = None
                    self.state = "IDLE"
                    self.state_timer = now
                    self.gate_open_angle = 0

    def generate_frame(self):
        """
        Draws the standard canvas and the vehicle.
        Returns: JPEG encoded bytes of the frame.
        """
        self.update()
        
        # Create a deep dark elegant cyber canvas (gradient from Dark Blue to Slate grey)
        img = np.zeros((self.height, self.width, 3), dtype=np.uint8)
        img[:] = (20, 24, 33) # Dark futuristic background
        
        # Draw road
        cv2.rectangle(img, (0, self.road_y - 20), (self.width, self.road_y + 80), (45, 52, 64), -1)
        # Road lane lines (dashed yellow)
        for x in range(0, self.width, 60):
            cv2.line(img, (x, self.road_y + 30), (x + 30, self.road_y + 30), (0, 190, 240), 2)
            
        # Draw Entry / Exit gate base
        cv2.rectangle(img, (self.gate_x - 10, self.road_y - 60), (self.gate_x + 10, self.road_y - 20), (80, 90, 100), -1)
        # Draw barrier gate pole (animated lifting)
        # 0 deg = horizontal, 90 deg = vertical
        rad = np.deg2rad(self.gate_open_angle)
        pole_length = 100
        end_x = int(self.gate_x - pole_length * np.cos(rad))
        end_y = int((self.road_y - 50) - pole_length * np.sin(rad))
        # Draw striped barrier pole
        cv2.line(img, (self.gate_x - 5, self.road_y - 50), (end_x, end_y), (0, 0, 255), 6) # Red/White line placeholder
        
        # Draw CCTV HUD (grid lines, camera name, recording status)
        cv2.putText(img, "CAM_01_GATEWAY", (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 1, cv2.LINE_AA)
        # Red record blinking dot
        blinking_red = (0, 0, 255) if int(time.time() * 2) % 2 == 0 else (100, 100, 100)
        cv2.circle(img, (200, 28), 6, blinking_red, -1)
        cv2.putText(img, "REC", (215, 33), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 1, cv2.LINE_AA)
        
        # Current time timestamp
        current_time = time.strftime("%Y-%m-%d %H:%M:%S")
        cv2.putText(img, current_time, (self.width - 220, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 1, cv2.LINE_AA)
        
        # Draw UI layout / borders
        cv2.rectangle(img, (10, 10), (self.width - 10, self.height - 10), (0, 255, 128), 1) # Green cyber border
        
        # Draw Simulated Car if active
        car = self.active_car
        if car is not None:
            car_x = car["x"]
            car_y = car["y"]
            info = car["info"]
            
            # Map string color to BGR tuple
            color_map = {
                "Black": (30, 30, 30),
                "Red": (50, 50, 220),
                "White": (220, 220, 220),
                "Blue": (220, 100, 50),
                "Grey": (120, 120, 120),
                "Yellow": (50, 220, 220)
            }
            car_color_bgr = color_map.get(info["color"], (150, 150, 150))
            
            # Draw Car body (a rectangular stylized sedan)
            cv2.rectangle(img, (car_x, car_y - 45), (car_x + 140, car_y + 15), car_color_bgr, -1)
            # Car cabin (glass roof)
            cv2.rectangle(img, (car_x + 30, car_y - 70), (car_x + 100, car_y - 45), (100, 100, 100), -1)
            # Wheels
            cv2.circle(img, (car_x + 30, car_y + 15), 15, (10, 10, 10), -1)
            cv2.circle(img, (car_x + 110, car_y + 15), 15, (10, 10, 10), -1)
            # Headlights / Taillights
            cv2.rectangle(img, (car_x + 135, car_y - 40), (car_x + 140, car_y - 30), (0, 255, 255), -1) # Front headlamp
            cv2.rectangle(img, (car_x, car_y - 40), (car_x + 5, car_y - 30), (0, 0, 255), -1) # Back brake tail
            
            # License Plate on vehicle front/back
            cv2.rectangle(img, (car_x + 120, car_y - 15), (car_x + 138, car_y - 2), (255, 255, 255), -1)
            cv2.putText(img, info["plate"][:4], (car_x + 121, car_y - 5), cv2.FONT_HERSHEY_SIMPLEX, 0.25, (0, 0, 0), 1)

            # --- AI Overlay Drawing (Bounding Boxes + Text Labels) ---
            if self.state == "PROCESSING":
                # SCANNING LASER EFFECT (Neon cyan scanning bar scrolling across the car)
                scan_y_offset = int((time.time() * 200) % 70) - 35
                cv2.line(img, (car_x - 10, car_y + scan_y_offset), (car_x + 150, car_y + scan_y_offset), (255, 255, 0), 2)
                cv2.putText(img, "AI STATUS: SCANNING...", (car_x + 10, car_y - 85), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 0), 1, cv2.LINE_AA)
            
            elif self.state in ["GATE_OPENING", "MOVING_AWAY"]:
                # Draw bounding box around vehicle (YOLO style green glow)
                box_color = (0, 0, 255) if info["is_blacklist"] else (0, 255, 0)
                cv2.rectangle(img, (car_x - 5, car_y - 75), (car_x + 145, car_y + 25), box_color, 2)
                
                # License Plate Detection Box
                cv2.rectangle(img, (car_x + 115, car_y - 20), (car_x + 142, car_y), (255, 0, 255), 2)
                
                # Tag texts
                label = f"{info['brand']} {info['model']} [{info['color']}]"
                plate_label = f"PLATE: {info['plate']}"
                
                # Draw HUD Panel above car
                cv2.rectangle(img, (car_x - 5, car_y - 120), (car_x + 180, car_y - 78), (15, 20, 28), -1)
                cv2.rectangle(img, (car_x - 5, car_y - 120), (car_x + 180, car_y - 78), box_color, 1)
                
                cv2.putText(img, label, (car_x, car_y - 105), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (255, 255, 255), 1, cv2.LINE_AA)
                cv2.putText(img, plate_label, (car_x, car_y - 90), cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 255, 255) if not info["is_blacklist"] else (0, 0, 255), 1, cv2.LINE_AA)
                
                # Blacklist Alert Banner in center of screen!
                if info["is_blacklist"]:
                    alert_y = 70 + int(np.sin(time.time() * 10) * 5)
                    cv2.rectangle(img, (150, alert_y), (self.width - 150, alert_y + 40), (0, 0, 200), -1)
                    cv2.rectangle(img, (150, alert_y), (self.width - 150, alert_y + 40), (255, 255, 255), 2)
                    cv2.putText(img, "WARNING: BLACKLISTED VEHICLE DETECTED", (170, alert_y + 25), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 2, cv2.LINE_AA)
                    
        # Encode as JPEG
        ret, jpeg = cv2.imencode(".jpg", img)
        return jpeg.tobytes()
        
    def get_last_event(self):
        """
        Returns the last processed event and resets it.
        """
        e = self.last_detection_event
        self.last_detection_event = None
        return e
