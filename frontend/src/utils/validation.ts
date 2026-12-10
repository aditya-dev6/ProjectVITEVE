export function validateUserRegistration(
    usercode: string,
    email: string
): string | null {
    const trimmedCode = usercode.trim();
    const trimmedEmail = email.trim();

    if (!trimmedEmail.includes('@')) {
        return 'Enter a valid university email address.';
    }

    const [localPart, domain] = trimmedEmail.split('@');

    if (domain.toLowerCase() !== 'vitbhopal.ac.in') {
        return 'Email must use the @vitbhopal.ac.in domain.';
    }

    const emailRegNo = localPart.includes('.')
        ? localPart.substring(localPart.lastIndexOf('.') + 1)
        : localPart;

    if (emailRegNo.toLowerCase() !== trimmedCode.toLowerCase()) {
        return 'Usercode must match the registration number in your email.';
    }

    return null;
}
