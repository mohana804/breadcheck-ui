import React from 'react';

import { Result } from 'antd';

import { Link } from '@/components/custom/Typography';

type Props = {
  displayExtra?: boolean;
  error: any;
  errorMessage: any;
};

const ErrorResult: React.FC<Props> = ({ displayExtra, error = 2, errorMessage }) => {
  // console.log('ErrorResult', error, errorMessage);

  return (
    <div>
      <Result
        status="error"
        title="Error"
        subTitle={
          <div>
            {errorMessage || JSON.stringify(error)}
            <br />
          </div>
        }
        extra={displayExtra ? <Link href="/dashboard">Back Home</Link> : null}
      />
    </div>
  );
};

export default ErrorResult;
