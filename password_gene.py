import random
import string
import secrets  # Cryptographically secure random generator


def get_password_length():
    """Prompt user for password length with validation."""
    while True:
        try:
            length = int(input("Enter desired password length (minimum 4): "))
            if length < 4:
                print("Password length must be at least 4 characters.")
                continue
            if length > 128:
                print("Maximum length is 128 characters.")
                continue
            return length
        except ValueError:
            print("Please enter a valid number.")


def get_character_types():
    """Allow user to select which character types to include."""
    print("\nSelect character types to include (y/n):")
    
    use_uppercase = input("Include uppercase letters (A-Z)? [y/n]: ").lower().startswith('y')
    use_lowercase = input("Include lowercase letters (a-z)? [y/n]: ").lower().startswith('y')
    use_digits = input("Include digits (0-9)? [y/n]: ").lower().startswith('y')
    use_symbols = input("Include special symbols (!@#$...)? [y/n]: ").lower().startswith('y')
    
    # Ensure at least one type is selected
    if not any([use_uppercase, use_lowercase, use_digits, use_symbols]):
        print("At least one character type must be selected. Using all types.")
        return True, True, True, True
    
    return use_uppercase, use_lowercase, use_digits, use_symbols


def generate_password(length, use_uppercase=True, use_lowercase=True, 
                      use_digits=True, use_symbols=True):
    """
    Generate a secure random password using secrets module.
    
    Args:
        length: Desired password length
        use_uppercase: Include A-Z
        use_lowercase: Include a-z
        use_digits: Include 0-9
        use_symbols: Include special characters
    
    Returns:
        Generated password string
    """
    # Build character pool
    characters = ""
    if use_uppercase:
        characters += string.ascii_uppercase
    if use_lowercase:
        characters += string.ascii_lowercase
    if use_digits:
        characters += string.digits
    if use_symbols:
        characters += string.punctuation
    
    # Generate password using cryptographically secure random choice
    password = ''.join(secrets.choice(characters) for _ in range(length))
    
    return password


def calculate_strength(password):
    """Calculate and display password strength."""
    score = 0
    feedback = []
    
    # Length check
    if len(password) >= 8:
        score += 1
    if len(password) >= 16:
        score += 1
    
    # Character variety checks
    if any(c.isupper() for c in password):
        score += 1
    else:
        feedback.append("Add uppercase letters")
        
    if any(c.islower() for c in password):
        score += 1
    else:
        feedback.append("Add lowercase letters")
        
    if any(c.isdigit() for c in password):
        score += 1
    else:
        feedback.append("Add digits")
        
    if any(c in string.punctuation for c in password):
        score += 1
    else:
        feedback.append("Add special symbols")
    
    # Determine strength label
    strength_levels = {
        0: "Very Weak",
        1: "Weak",
        2: "Fair",
        3: "Good",
        4: "Strong",
        5: "Very Strong"
    }
    
    strength = strength_levels.get(min(score, 5), "Unknown")
    
    return strength, feedback


def main():
    """Main application loop."""
    print("=" * 50)
    print("   SECURE PASSWORD GENERATOR")
    print("=" * 50)
    print("Generate strong, random passwords for your accounts.\n")
    
    while True:
        # Get user specifications
        length = get_password_length()
        use_upper, use_lower, use_digits, use_symbols = get_character_types()
        
        # Generate password
        password = generate_password(length, use_upper, use_lower, use_digits, use_symbols)
        
        # Calculate strength
        strength, feedback = calculate_strength(password)
        
        # Display results
        print("\n" + "=" * 50)
        print("   GENERATED PASSWORD")
        print("=" * 50)
        print(f"\nPassword: {password}")
        print(f"\nLength: {len(password)} characters")
        print(f"Strength: {strength}")
        
        if feedback:
            print(f"Suggestions to improve: {', '.join(feedback)}")
        
        print("=" * 50)
        
        # Ask to generate another
        again = input("\nGenerate another password? (y/n): ").lower().strip()
        if not again.startswith('y'):
            print("\nThank you for using the Password Generator. Stay secure!")
            break


if __name__ == "__main__":
    main()