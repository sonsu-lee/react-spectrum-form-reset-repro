import {useActionState, useContext, useEffect, useState} from 'react';
import {
  Button,
  Checkbox,
  FieldError,
  FieldErrorContext,
  Form,
  Input,
  Label,
  TextField
} from 'react-aria-components';

interface ActionState {
  company: string;
  email: string;
  errors: Record<string, string>;
  submitCount: number;
}

const INITIAL_STATE: ActionState = {
  company: 'Acme Inc.',
  email: 'alice@example.com',
  errors: {},
  submitCount: 0
};

// Simulates a React 19 form action returning a server-side validation error.
async function createAccount(prev: ActionState, formData: FormData): Promise<ActionState> {
  let company = String(formData.get('company') ?? prev.company);
  let email = String(formData.get('email') ?? '');

  return {
    company,
    email,
    errors: {
      email: `"${email}" is already registered.`
    },
    submitCount: prev.submitCount + 1
  };
}

function EmailValidationObserver({onChange}: {onChange: (error: string | null) => void}) {
  let validation = useContext(FieldErrorContext);
  let message = validation?.isInvalid ? validation.validationErrors.join(' ') : null;

  useEffect(() => {
    onChange(message);
  }, [message, onChange]);

  return null;
}

export default function App() {
  let [isBusiness, setIsBusiness] = useState(true);
  let [displayedEmailError, setDisplayedEmailError] = useState<string | null>(null);
  let [editedAtSubmit, setEditedAtSubmit] = useState(-1);
  let [state, formAction, isPending] = useActionState(createAccount, INITIAL_STATE);

  let expectedEmailError = state.errors.email ?? null;
  let editedSinceSubmit = editedAtSubmit === state.submitCount;
  let isBugReproduced =
    expectedEmailError !== null && !editedSinceSubmit && displayedEmailError === null;

  return (
    <main className="page">
      <h1>Create account</h1>
      <p className="instructions">
        <strong>Broken case:</strong> Uncheck <strong>Business account</strong> (hiding the earlier
        Company field), then click <strong>Create account</strong>. The server returns a validation
        error for Email, but it disappears immediately.
        <br />
        <strong>Working contrast:</strong> Reload and click <strong>Create account</strong> while{' '}
        <strong>Business account</strong> stays checked — the same error stays visible.
      </p>

      <Checkbox className="checkbox" isSelected={isBusiness} onChange={setIsBusiness}>
        <span className="checkbox-box" aria-hidden="true" />
        Business account (shows Company field)
      </Checkbox>

      <Form className="form" action={formAction} validationErrors={state.errors}>
        {isBusiness && (
          <TextField className="field" name="company" defaultValue={state.company}>
            <Label>Company</Label>
            <Input />
            <FieldError />
          </TextField>
        )}

        <TextField
          className="field"
          name="email"
          type="email"
          defaultValue={state.email}
          onChange={() => setEditedAtSubmit(state.submitCount)}>
          <Label>Email</Label>
          <Input />
          <FieldError />
          <EmailValidationObserver onChange={setDisplayedEmailError} />
        </TextField>

        <Button className="submit" type="submit" isDisabled={isPending}>
          Create account
        </Button>
      </Form>

      <ol className="status">
        <li>
          Company field: <strong>{isBusiness ? 'mounted' : 'unmounted'}</strong>
        </li>
        <li>
          Submissions: <strong>{state.submitCount}</strong>
        </li>
        <li>
          Server returned for <code>email</code>:{' '}
          <strong>{expectedEmailError ?? '(not submitted yet)'}</strong>
        </li>
        <li className={isBugReproduced ? 'status-bug' : undefined}>
          Displayed on Email field: <strong>{displayedEmailError ?? '(none)'}</strong>
          {isBugReproduced ? ` (expected ${expectedEmailError})` : ''}
        </li>
      </ol>
    </main>
  );
}
