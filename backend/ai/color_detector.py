import cv2
import numpy as np

def detect_vehicle_color(image_bgr):
    """
    Detects the dominant color of a vehicle from a BGR image crop using HSV color range thresholding.
    Returns: A string representing the color (e.g. 'Red', 'Blue', 'White', 'Black', 'Grey', etc.)
    """
    if image_bgr is None or image_bgr.size == 0:
        return "Unknown"

    # Convert to HSV color space
    hsv = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2HSV)

    # Define color thresholds in HSV
    # H: [0-180], S: [0-255], V: [0-255]
    color_ranges = {
        "Red": [
            ((0, 70, 50), (10, 255, 255)),
            ((170, 70, 50), (180, 255, 255))
        ],
        "Yellow": [((15, 70, 70), (35, 255, 255))],
        "Green": [((36, 50, 50), (85, 255, 255))],
        "Blue": [((90, 50, 50), (125, 255, 255))],
        "White": [((0, 0, 180), (180, 40, 255))],
        "Black": [((0, 0, 0), (180, 255, 50))],
        "Grey": [((0, 0, 50), (180, 40, 180))],
        "Orange": [((11, 100, 100), (25, 255, 255))]
    }

    color_scores = {}

    for color_name, ranges in color_ranges.items():
        score = 0
        for lower, upper in ranges:
            lower_arr = np.array(lower, dtype="uint8")
            upper_arr = np.array(upper, dtype="uint8")
            mask = cv2.inRange(hsv, lower_arr, upper_arr)
            score += cv2.countNonZero(mask)
        color_scores[color_name] = score

    # Find the color with the maximum score
    best_color = max(color_scores, key=color_scores.get)
    
    # If the score is too low or flat, fallback to White or Grey
    if color_scores[best_color] == 0:
        return "White"
        
    return best_color
